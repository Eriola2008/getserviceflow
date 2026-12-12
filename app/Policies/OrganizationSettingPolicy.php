<?php

namespace App\Policies;

use App\Enums\OrganizationRole;
use App\Models\OrganizationSetting;
use App\Models\User;

/**
 * Matrice 04_SECURITY_AND_PERMISSIONS.md §3.1 : « Paramètres de l'organisation » —
 * FULL owner / READ manager / NONE employee.
 */
class OrganizationSettingPolicy
{
    public function viewAny(User $user): bool
    {
        return in_array($user->roleInActiveOrganization(), [OrganizationRole::Owner, OrganizationRole::Manager], true);
    }

    public function view(User $user, OrganizationSetting $setting): bool
    {
        return $this->belongsToActiveOrganization($user, $setting) && $this->viewAny($user);
    }

    public function update(User $user, OrganizationSetting $setting): bool
    {
        return $this->belongsToActiveOrganization($user, $setting)
            && $user->roleInActiveOrganization() === OrganizationRole::Owner;
    }

    private function belongsToActiveOrganization(User $user, OrganizationSetting $setting): bool
    {
        $activeOrganizationId = $user->activeOrganization()?->id;

        return $activeOrganizationId !== null && $activeOrganizationId === $setting->organization_id;
    }
}
