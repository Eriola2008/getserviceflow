<?php

namespace App\Policies;

use App\Enums\OrganizationRole;
use App\Models\AppointmentAssignment;
use App\Models\OrganizationMember;
use App\Models\User;

/**
 * 04_SECURITY_AND_PERMISSIONS.md §3.1 « Gestion des affectations (`appointment_assignments`) » :
 * FULL owner / FULL manager / NONE employee pour la gestion — l'employé ne peut que consulter ses
 * propres affectations, jamais en créer/supprimer (ce droit reste exclusivement owner/manager via
 * `AppointmentPolicy::assign()`, qui protège réellement la mutation).
 */
class AppointmentAssignmentPolicy
{
    public function viewAny(User $user): bool
    {
        return $this->hasAnyRole($user);
    }

    public function view(User $user, AppointmentAssignment $assignment): bool
    {
        if (! $this->belongsToActiveOrganization($user, $assignment)) {
            return false;
        }

        if ($this->isOwnerOrManager($user)) {
            return true;
        }

        $memberId = OrganizationMember::query()
            ->where('organization_id', $assignment->organization_id)
            ->where('user_id', $user->id)
            ->where('status', 'active')
            ->value('id');

        return $memberId !== null && $memberId === $assignment->organization_member_id;
    }

    public function create(User $user): bool
    {
        return $this->isOwnerOrManager($user);
    }

    public function delete(User $user, AppointmentAssignment $assignment): bool
    {
        return $this->belongsToActiveOrganization($user, $assignment) && $this->isOwnerOrManager($user);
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

    private function belongsToActiveOrganization(User $user, AppointmentAssignment $assignment): bool
    {
        $activeOrganizationId = $user->activeOrganization()?->id;

        return $activeOrganizationId !== null && $activeOrganizationId === $assignment->organization_id;
    }
}
