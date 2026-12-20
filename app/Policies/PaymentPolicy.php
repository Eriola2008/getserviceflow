<?php

namespace App\Policies;

use App\Enums\OrganizationRole;
use App\Models\Payment;
use App\Models\User;

/**
 * 04_SECURITY_AND_PERMISSIONS.md §3.1 « Gestion des paiements » : FULL owner / FULL manager /
 * NONE employee. Aucune méthode `update`/`delete` : un paiement enregistré est immuable (suivi
 * manuel historique, `03_DATABASE_SCHEMA.md` §8 — aucune correction/suppression documentée).
 */
class PaymentPolicy
{
    public function viewAny(User $user): bool
    {
        return $this->isOwnerOrManager($user);
    }

    public function view(User $user, Payment $payment): bool
    {
        return $this->belongsToActiveOrganization($user, $payment) && $this->isOwnerOrManager($user);
    }

    public function create(User $user): bool
    {
        return $this->isOwnerOrManager($user);
    }

    private function isOwnerOrManager(User $user): bool
    {
        return in_array($user->roleInActiveOrganization(), [OrganizationRole::Owner, OrganizationRole::Manager], true);
    }

    private function belongsToActiveOrganization(User $user, Payment $payment): bool
    {
        $activeOrganizationId = $user->activeOrganization()?->id;

        return $activeOrganizationId !== null && $activeOrganizationId === $payment->organization_id;
    }
}
