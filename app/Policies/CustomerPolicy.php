<?php

namespace App\Policies;

use App\Enums\OrganizationRole;
use App\Models\Customer;
use App\Models\User;

/**
 * 04_SECURITY_AND_PERMISSIONS.md §3.1 « Gestion des clients » : FULL owner / FULL manager /
 * READ (scopé à ses interventions) employee. Décision Phase 4 (validée explicitement, voir
 * IMPLEMENTATION_ROADMAP.md) : le scope employee dépend de `appointment_assignments`, qui
 * n'existe pas encore (Phase 7 non commencée) — employee n'a donc **aucun accès** au module
 * Clients tant que les interventions ne sont pas livrées. À rouvrir explicitement à ce moment-là,
 * jamais par anticipation (DEVELOPMENT_RULES.md §14).
 */
class CustomerPolicy
{
    public function viewAny(User $user): bool
    {
        return $this->isOwnerOrManager($user);
    }

    public function view(User $user, Customer $customer): bool
    {
        return $this->belongsToActiveOrganization($user, $customer) && $this->isOwnerOrManager($user);
    }

    public function create(User $user): bool
    {
        return $this->isOwnerOrManager($user);
    }

    public function update(User $user, Customer $customer): bool
    {
        return $this->belongsToActiveOrganization($user, $customer) && $this->isOwnerOrManager($user);
    }

    public function archive(User $user, Customer $customer): bool
    {
        return $this->belongsToActiveOrganization($user, $customer) && $this->isOwnerOrManager($user);
    }

    public function restore(User $user, Customer $customer): bool
    {
        return $this->belongsToActiveOrganization($user, $customer) && $this->isOwnerOrManager($user);
    }

    public function resendInvitation(User $user, Customer $customer): bool
    {
        return $this->belongsToActiveOrganization($user, $customer) && $this->isOwnerOrManager($user);
    }

    public function acceptJoinRequest(User $user, Customer $customer): bool
    {
        return $this->belongsToActiveOrganization($user, $customer) && $this->isOwnerOrManager($user);
    }

    public function declineJoinRequest(User $user, Customer $customer): bool
    {
        return $this->belongsToActiveOrganization($user, $customer) && $this->isOwnerOrManager($user);
    }

    private function isOwnerOrManager(User $user): bool
    {
        return in_array($user->roleInActiveOrganization(), [OrganizationRole::Owner, OrganizationRole::Manager], true);
    }

    private function belongsToActiveOrganization(User $user, Customer $customer): bool
    {
        $activeOrganizationId = $user->activeOrganization()?->id;

        return $activeOrganizationId !== null && $activeOrganizationId === $customer->organization_id;
    }
}
