<?php

namespace App\Actions\Organizations;

use App\Enums\SubscriptionPlan;
use App\Enums\SubscriptionStatus;
use App\Models\ActivityLog;
use App\Models\Organization;
use App\Models\Subscription;
use App\Models\User;
use App\Support\TrialEligibility;
use Illuminate\Support\Facades\DB;

/**
 * Correction explicite (audit permissions, Parties 2.1 et 2.2) : la formule n'est plus imposée
 * (toujours Growth) ni créée automatiquement par `CreateOrganization` — l'owner CHOISIT sa formule
 * juste après avoir créé son organisation, avant d'entrer dans le tableau de bord
 * (`SubscriptionPlanSelectionController`). L'essai de 14 jours, quand il est accordé, porte
 * désormais sur CETTE formule choisie (jamais toujours Growth, voir `Subscription::effectivePlan()`).
 *
 * L'éligibilité à l'essai est vérifiée par PERSONNE (`TrialEligibility`, `user_id` + `email`),
 * jamais par organisation : une personne qui a déjà eu un essai (sur une autre organisation) ou
 * qui a déjà payé n'en reçoit plus jamais un second — elle choisit tout de même sa formule ici,
 * mais démarre directement au statut `none` (aucun accès en écriture tant qu'elle n'a pas payé,
 * voir `EnsureSubscriptionAllowsWrites`), jamais un essai détourné.
 */
class StartOrganizationSubscription
{
    public function __construct(private readonly TrialEligibility $trialEligibility) {}

    public function handle(Organization $organization, User $user, SubscriptionPlan $plan): Subscription
    {
        return DB::transaction(function () use ($organization, $user, $plan) {
            $eligibleForTrial = $this->trialEligibility->isEligible($user);

            $subscription = Subscription::create([
                'organization_id' => $organization->id,
                'status' => $eligibleForTrial ? SubscriptionStatus::Trialing : SubscriptionStatus::None,
                'plan' => $plan,
                'trial_ends_at' => $eligibleForTrial ? now()->addDays(SubscriptionPlan::TRIAL_DAYS) : null,
            ]);

            if ($eligibleForTrial) {
                $this->trialEligibility->consume($user, $organization, 'trial');
            }

            ActivityLog::create([
                'organization_id' => $organization->id,
                'user_id' => $user->id,
                'action' => 'subscription.plan_chosen',
                'subject_type' => Subscription::class,
                'subject_id' => $subscription->id,
                'description' => $eligibleForTrial
                    ? "Offre « {$plan->label()} » choisie par {$user->name}, essai gratuit de 14 jours démarré"
                    : "Offre « {$plan->label()} » choisie par {$user->name}, aucun essai restant — paiement requis",
            ]);

            return $subscription;
        });
    }
}
