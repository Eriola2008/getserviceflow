<?php

namespace App\Policies;

use App\Enums\OrganizationRole;
use App\Models\Appointment;
use App\Models\OrganizationMember;
use App\Models\User;

/**
 * Lot 5 (2026-12-25) : fil de messages interne à l'équipe — même patron d'accès que
 * `AppointmentPhotoPolicy` (owner/manager toujours, employé seulement sur une intervention qui
 * lui est assignée). Jamais consulté par un client (aucune Policy équivalente côté portail
 * client, par construction).
 */
class AppointmentInternalMessagePolicy
{
    public function viewAny(User $user, Appointment $appointment): bool
    {
        if (! $this->appointmentBelongsToActiveOrganization($user, $appointment)) {
            return false;
        }

        return $this->isOwnerOrManager($user) || $this->isAssignedEmployee($user, $appointment);
    }

    public function create(User $user, Appointment $appointment): bool
    {
        return $this->viewAny($user, $appointment);
    }

    private function isOwnerOrManager(User $user): bool
    {
        return in_array($user->roleInActiveOrganization(), [OrganizationRole::Owner, OrganizationRole::Manager], true);
    }

    private function appointmentBelongsToActiveOrganization(User $user, Appointment $appointment): bool
    {
        $activeOrganizationId = $user->activeOrganization()?->id;

        return $activeOrganizationId !== null && $activeOrganizationId === $appointment->organization_id;
    }

    private function isAssignedEmployee(User $user, Appointment $appointment): bool
    {
        $memberId = OrganizationMember::query()
            ->where('organization_id', $appointment->organization_id)
            ->where('user_id', $user->id)
            ->where('status', 'active')
            ->value('id');

        if ($memberId === null) {
            return false;
        }

        return $appointment->assignments()->where('organization_member_id', $memberId)->exists();
    }
}
