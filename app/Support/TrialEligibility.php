<?php

namespace App\Support;

use App\Models\Organization;
use App\Models\TrialConsumption;
use App\Models\User;

/**
 * Correction explicite (audit permissions, Partie 2.2) : "Essai gratuit 14 jours, une seule fois
 * par personne, jamais 2 fois après un paiement." Toujours vérifiée par PERSONNE (`user_id` ET
 * `email`, voir `trial_consumptions`), jamais par organisation — une organisation n'a pas de
 * mémoire propre, seule la personne qui la crée en a une. Vérifier l'e-mail en plus de l'ID
 * ferme le contournement "je supprime mon compte et je me réinscris avec le même e-mail" : la
 * ligne `trial_consumptions` survit à la suppression du `User` (`user_id` passe à `null`, jamais
 * la ligne elle-même).
 */
class TrialEligibility
{
    public function isEligible(User $user): bool
    {
        return ! TrialConsumption::query()
            ->where('user_id', $user->id)
            ->orWhere('email', $user->email)
            ->exists();
    }

    /**
     * Verrouille définitivement l'essai pour cette personne. Idempotent : n'insère rien si elle
     * a déjà consommé son essai (ou déjà payé) auparavant — appelée à la fois au début d'un essai
     * et au premier paiement réel (`ProcessPaddleWebhookEvent`), pour que l'ordre des deux
     * événements ne crée jamais deux lignes ni ne laisse passer un second essai entre les deux.
     */
    public function consume(User $user, ?Organization $organization, string $source = 'trial'): void
    {
        if (! $this->isEligible($user)) {
            return;
        }

        TrialConsumption::create([
            'user_id' => $user->id,
            'email' => $user->email,
            'organization_id' => $organization?->id,
            'source' => $source,
            'consumed_at' => now(),
        ]);
    }
}
