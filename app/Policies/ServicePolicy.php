<?php

namespace App\Policies;

use App\Enums\OrganizationRole;
use App\Models\Service;
use App\Models\User;

/**
 * 04_SECURITY_AND_PERMISSIONS.md §3.1 « Gestion du catalogue de services » : FULL owner /
 * MANAGE manager / READ employee (non scopé — contrairement à Customers, la lecture du
 * catalogue ne dépend d'aucune donnée Phase 7 non livrée, elle est donc accordée dès
 * maintenant, cf. IMPLEMENTATION_ROADMAP.md et l'audit de réutilisation du patron Phase 4).
 */
class ServicePolicy
{
    public function viewAny(User $user): bool
    {
        return $this->hasAnyRole($user);
    }

    public function view(User $user, Service $service): bool
    {
        return $this->belongsToActiveOrganization($user, $service) && $this->hasAnyRole($user);
    }

    public function create(User $user): bool
    {
        return $this->isOwnerOrManager($user);
    }

    public function update(User $user, Service $service): bool
    {
        return $this->belongsToActiveOrganization($user, $service) && $this->isOwnerOrManager($user);
    }

    public function deactivate(User $user, Service $service): bool
    {
        return $this->belongsToActiveOrganization($user, $service) && $this->isOwnerOrManager($user);
    }

    public function reactivate(User $user, Service $service): bool
    {
        return $this->belongsToActiveOrganization($user, $service) && $this->isOwnerOrManager($user);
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

    private function belongsToActiveOrganization(User $user, Service $service): bool
    {
        $activeOrganizationId = $user->activeOrganization()?->id;

        return $activeOrganizationId !== null && $activeOrganizationId === $service->organization_id;
    }
}
