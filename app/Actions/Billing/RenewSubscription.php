<?php

namespace App\Actions\Billing;

use App\Actions\Subscriptions\SyncEmployeeAccessWithPlanLimit;
use App\Enums\SubscriptionPlan;
use App\Enums\SubscriptionStatus;
use App\Models\Subscription;
use Carbon\CarbonInterface;

/**
 * Correction explicite (audit permissions, Partie 2.3) : règle d'ancrage pour les abonnements
 * successifs, PAS celle d'un abonnement Paddle récurrent classique (Paddle recalculerait lui-même
 * la date à sa façon, incompatible avec cette règle) — voir `transaction.completed` dans
 * `ProcessPaddleWebhookEvent`, jamais `subscription.*`.
 *
 *   - Payé AVANT l'échéance en cours (`current_period_end`, ou `trial_ends_at` pendant un essai)
 *     -> nouvelle échéance = ancienne échéance + durée payée. Exemple : fin le 18 janvier, payé le
 *     15 janvier pour 1 mois -> nouvelle fin le 18 février, JAMAIS le 15 février. Les jours
 *     restants ne sont jamais perdus.
 *   - Payé APRÈS l'échéance (ou aucune échéance encore connue, ex. tout premier paiement) ->
 *     nouvelle échéance = date de paiement + durée payée. Exemple : fin le 18 janvier, payé le 20
 *     janvier -> nouvelle fin le 20 février.
 */
class RenewSubscription
{
    public function __construct(private readonly SyncEmployeeAccessWithPlanLimit $syncEmployeeAccess) {}

    public function handle(Subscription $subscription, SubscriptionPlan $plan, int $months, CarbonInterface $paidAt): void
    {
        $anchor = $subscription->current_period_end ?? $subscription->trial_ends_at;
        $base = ($anchor !== null && $anchor->greaterThan($paidAt)) ? $anchor : $paidAt;

        $subscription->update([
            'status' => SubscriptionStatus::Active,
            'plan' => $plan,
            'current_period_start' => $base,
            'current_period_end' => $base->copy()->addMonths($months),
            // Nouvelle échéance = nouveaux rappels d'expiration à déclencher en temps voulu,
            // jamais ceux déjà envoyés pour l'ancienne échéance qu'on vient de dépasser.
            'expiry_reminder_3d_sent_at' => null,
            'expiry_reminder_1d_sent_at' => null,
            'expiry_reminder_0d_sent_at' => null,
        ]);

        // Un paiement peut changer de formule (upgrade OU downgrade, voir `ProcessPaddleWebhookEvent`
        // -> `handleRenewalTransaction()`, jamais seulement renouveler la même) : synchronise
        // systématiquement l'accès des employés sur la nouvelle limite, même quand la formule n'a
        // pas changé (idempotent dans ce cas — aucun membre `plan_limit_suspended_at` à bouger).
        if ($subscription->organization !== null) {
            $this->syncEmployeeAccess->handle($subscription->organization, $plan->employeeLimit());
        }
    }
}
