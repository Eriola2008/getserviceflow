<?php

namespace App\Policies;

use App\Enums\OrganizationRole;
use App\Models\ActivityLog;
use App\Models\User;

/**
 * Matrice 04_SECURITY_AND_PERMISSIONS.md §3.1 : « Consultation du journal d'activité » —
 * FULL owner / READ manager (hors actions administratives sensibles du Owner) / NONE employee.
 */
class ActivityLogPolicy
{
    /**
     * Actions considérées comme administratives sensibles, masquées au Manager.
     */
    private const SENSITIVE_ACTIONS = [
        'organization.suspended',
        'organization.archived',
        'organization_member.role_updated',
        'organization_member.owner_removed',
    ];

    public function viewAny(User $user): bool
    {
        return $user->roleInActiveOrganization() !== null
            && $user->roleInActiveOrganization() !== OrganizationRole::Employee;
    }

    public function view(User $user, ActivityLog $log): bool
    {
        $activeOrganizationId = $user->activeOrganization()?->id;

        if ($activeOrganizationId === null || $activeOrganizationId !== $log->organization_id) {
            return false;
        }

        $role = $user->roleInActiveOrganization();

        if ($role === OrganizationRole::Owner) {
            return true;
        }

        if ($role === OrganizationRole::Manager) {
            return ! in_array($log->action, self::SENSITIVE_ACTIONS, true);
        }

        return false;
    }
}
