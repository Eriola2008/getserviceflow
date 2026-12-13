<?php

namespace App\Policies;

use App\Enums\OrganizationRole;
use App\Models\OrganizationInvitation;
use App\Models\User;

/**
 * 04_SECURITY_AND_PERMISSIONS.md §9 : Owner et Manager peuvent inviter/consulter/révoquer/réémettre
 * les invitations de leur organisation active. Employee n'a aucun accès. Aucune méthode de cette
 * Policy ne permet de choisir le rôle `owner` pour une invitation — cette restriction est appliquée
 * dans le Form Request de création, pas ici (la Policy autorise l'action elle-même, pas sa charge).
 */
class OrganizationInvitationPolicy
{
    public function viewAny(User $user): bool
    {
        return $this->canManageInvitations($user);
    }

    public function view(User $user, OrganizationInvitation $invitation): bool
    {
        return $this->belongsToActiveOrganization($user, $invitation) && $this->canManageInvitations($user);
    }

    public function create(User $user): bool
    {
        return $this->canManageInvitations($user);
    }

    public function revoke(User $user, OrganizationInvitation $invitation): bool
    {
        return $this->belongsToActiveOrganization($user, $invitation) && $this->canManageInvitations($user);
    }

    public function resend(User $user, OrganizationInvitation $invitation): bool
    {
        return $this->belongsToActiveOrganization($user, $invitation) && $this->canManageInvitations($user);
    }

    private function canManageInvitations(User $user): bool
    {
        return in_array($user->roleInActiveOrganization(), [OrganizationRole::Owner, OrganizationRole::Manager], true);
    }

    private function belongsToActiveOrganization(User $user, OrganizationInvitation $invitation): bool
    {
        $activeOrganizationId = $user->activeOrganization()?->id;

        return $activeOrganizationId !== null && $activeOrganizationId === $invitation->organization_id;
    }
}
