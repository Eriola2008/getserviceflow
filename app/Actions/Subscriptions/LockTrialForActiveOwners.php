<?php

namespace App\Actions\Subscriptions;

use App\Models\Subscription;
use App\Support\TrialEligibility;

/**
 * Correction explicite (audit permissions, Partie 2.2) : un paiement réel verrouille
 * définitivement l'essai gratuit pour CHAQUE owner actif de cette organisation — jamais
 * seulement pour celui qui a créé l'organisation à l'origine (un rôle owner peut être attribué à
 * plusieurs personnes), jamais seulement "après avoir eu un essai" : payer directement sans
 * jamais avoir trialé verrouille tout autant.
 *
 * Partagé par les deux chemins qui activent un abonnement sur premier paiement réel
 * (`ProcessPaddleWebhookEvent` pour `subscription.*` et `ApplyPaddleRenewalTransaction` pour les
 * transactions ponctuelles) — jamais dupliqué entre les deux.
 */
class LockTrialForActiveOwners
{
    public function __construct(private readonly TrialEligibility $trialEligibility) {}

    public function handle(Subscription $subscription): void
    {
        $subscription->organization?->activeMembers()
            ->where('role', 'owner')
            ->with('user')
            ->get()
            ->pluck('user')
            ->filter()
            ->each(fn ($owner) => $this->trialEligibility->consume($owner, $subscription->organization, 'payment'));
    }
}
