<?php

namespace App\Actions\Billing;

use App\Actions\Subscriptions\LockTrialForActiveOwners;
use App\Enums\SubscriptionPlan;
use App\Enums\SubscriptionStatus;
use App\Models\Subscription;
use App\Notifications\SubscriptionActivatedNotification;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

/**
 * Chemin UNIQUE qui applique réellement une transaction Paddle "renouvellement" (paiement
 * ponctuel 1/3/6 mois, voir `config('paddle.renewal_price_ids')`) à une `Subscription` — appelé
 * par DEUX chemins qui ne doivent jamais diverger :
 *   - `ProcessPaddleWebhookEvent` sur livraison du webhook `transaction.completed` (chemin
 *     principal, production) ;
 *   - `BillingController::success()`, qui vérifie directement via l'API Paddle
 *     (`FetchPaddleTransaction`) au retour du checkout — nécessaire car Paddle ne peut livrer
 *     AUCUN webhook vers `127.0.0.1` en développement local, ce qui laissait la page Billing
 *     bloquée indéfiniment sur "Subscribe" après un paiement sandbox pourtant réussi. Reste
 *     utile en production aussi : filet de sécurité si un webhook est retardé ou jamais livré.
 *
 * Idempotent PAR TRANSACTION (`last_renewal_transaction_id`, jamais par `paddle_webhook_events`
 * qui ne dédoublonne que par ID d'ÉVÉNEMENT webhook — inutilisable ici car le chemin API ne reçoit
 * aucun événement) : si les deux chemins traitent la même transaction (webhook arrivant après la
 * vérification API, ou rafraîchissement de la page de succès), la seconde application est un
 * no-op plutôt que de prolonger l'abonnement deux fois pour un seul paiement réel.
 *
 * @param  array<string, mixed>  $data  Le `data` d'un événement `transaction.completed` (webhook)
 *                                      OU la réponse `data` de `GET /transactions/{id}` (API) —
 *                                      Paddle utilise la même forme dans les deux cas.
 */
class ApplyPaddleRenewalTransaction
{
    public function __construct(
        private readonly RenewSubscription $renewSubscription,
        private readonly LockTrialForActiveOwners $lockTrialForActiveOwners,
    ) {}

    public function handle(array $data): bool
    {
        $organizationId = $data['custom_data']['organization_id'] ?? null;
        $transactionId = $data['id'] ?? null;

        if ($organizationId === null || $transactionId === null) {
            return false;
        }

        return DB::transaction(function () use ($organizationId, $transactionId, $data) {
            // Verrouille la ligne subscription : sérialise un webhook et une vérification API
            // arrivant au même instant pour la même organisation, jamais un agrégat `COUNT(*)`.
            $subscription = Subscription::where('organization_id', (int) $organizationId)
                ->lockForUpdate()
                ->first();

            // Une organisation sans aucune ligne `Subscription` n'a par construction jamais
            // choisi de formule (`StartOrganizationSubscription`) : rien à renouveler, ignoré
            // plutôt que d'en créer une à la volée sans formule explicitement choisie par l'owner.
            if ($subscription === null) {
                return false;
            }

            if ($subscription->last_renewal_transaction_id === $transactionId) {
                return true; // Déjà appliquée — idempotent par construction, pas une erreur.
            }

            $priceId = $data['items'][0]['price']['id'] ?? null;
            $renewal = $this->renewalForPriceId($priceId);

            if ($renewal === null) {
                return false;
            }

            $previousStatus = $subscription->status;
            $paidAt = isset($data['billed_at']) ? Carbon::parse($data['billed_at']) : now();

            $this->renewSubscription->handle($subscription, $renewal['plan'], $renewal['months'], $paidAt);
            $subscription->update(['last_renewal_transaction_id' => $transactionId]);

            if ($previousStatus !== SubscriptionStatus::Active) {
                $this->lockTrialForActiveOwners->handle($subscription);

                $subscription->organization?->notifyOwners(
                    new SubscriptionActivatedNotification($subscription->organization),
                );
            }

            return true;
        });
    }

    /**
     * @return array{plan: SubscriptionPlan, months: int}|null
     */
    private function renewalForPriceId(?string $priceId): ?array
    {
        if ($priceId === null) {
            return null;
        }

        foreach (SubscriptionPlan::cases() as $plan) {
            foreach ([1, 3, 6] as $months) {
                if (config("paddle.renewal_price_ids.{$plan->value}.{$months}") === $priceId) {
                    return ['plan' => $plan, 'months' => $months];
                }
            }
        }

        return null;
    }
}
