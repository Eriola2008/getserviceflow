<?php

namespace App\Policies;

use App\Enums\OrganizationRole;
use App\Models\PaymentProof;
use App\Models\User;

/**
 * Lot 8c (2026-12-25) : même patron que `InvoicePolicy` — FULL owner/manager, NONE employee
 * (jamais les finances globales de l'entreprise, voir la demande explicite de l'espace employé
 * simplifié, Lot 3). `view` couvre aussi l'accès au fichier photo privé (voir
 * `PaymentProofController::showPhoto()`), jamais une URL publique.
 */
class PaymentProofPolicy
{
    public function view(User $user, PaymentProof $proof): bool
    {
        return $this->belongsToActiveOrganization($user, $proof) && $this->isOwnerOrManager($user);
    }

    public function review(User $user, PaymentProof $proof): bool
    {
        return $this->belongsToActiveOrganization($user, $proof) && $this->isOwnerOrManager($user);
    }

    private function isOwnerOrManager(User $user): bool
    {
        return in_array($user->roleInActiveOrganization(), [OrganizationRole::Owner, OrganizationRole::Manager], true);
    }

    private function belongsToActiveOrganization(User $user, PaymentProof $proof): bool
    {
        $activeOrganizationId = $user->activeOrganization()?->id;

        return $activeOrganizationId !== null && $activeOrganizationId === $proof->organization_id;
    }
}
