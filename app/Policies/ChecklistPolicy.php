<?php

namespace App\Policies;

use App\Enums\OrganizationRole;
use App\Models\Checklist;
use App\Models\User;

/**
 * 04_SECURITY_AND_PERMISSIONS.md §3.1 « Gestion des checklists » : FULL owner / MANAGE manager /
 * READ employee — patron identique à `ServicePolicy` (catalogue non scopé par affectation, la
 * lecture seule du catalogue ne dépend d'aucune donnée Phase 7).
 */
class ChecklistPolicy
{
    public function viewAny(User $user): bool
    {
        return $this->hasAnyRole($user);
    }

    public function view(User $user, Checklist $checklist): bool
    {
        return $this->belongsToActiveOrganization($user, $checklist) && $this->hasAnyRole($user);
    }

    public function create(User $user): bool
    {
        return $this->isOwnerOrManager($user);
    }

    public function update(User $user, Checklist $checklist): bool
    {
        return $this->belongsToActiveOrganization($user, $checklist) && $this->isOwnerOrManager($user);
    }

    public function deactivate(User $user, Checklist $checklist): bool
    {
        return $this->belongsToActiveOrganization($user, $checklist) && $this->isOwnerOrManager($user);
    }

    public function reactivate(User $user, Checklist $checklist): bool
    {
        return $this->belongsToActiveOrganization($user, $checklist) && $this->isOwnerOrManager($user);
    }

    private function isOwnerOrManager(User $user): bool
    {
        return in_array($user->roleInActiveOrganization(), [OrganizationRole::Owner, OrganizationRole::Manager], true);
    }

    private function hasAnyRole(User $user): bool
    {
        return in_array(
            $user->roleInActiveOrganization(),
            [OrganizationRole::Owner, OrganizationRole::Manager, OrganizationRole::Employee],
            true,
        );
    }

    private function belongsToActiveOrganization(User $user, Checklist $checklist): bool
    {
        $activeOrganizationId = $user->activeOrganization()?->id;

        return $activeOrganizationId !== null && $activeOrganizationId === $checklist->organization_id;
    }
}
