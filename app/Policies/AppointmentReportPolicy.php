<?php

namespace App\Policies;

use App\Enums\AppointmentStatus;
use App\Enums\OrganizationRole;
use App\Models\Appointment;
use App\Models\AppointmentReport;
use App\Models\OrganizationMember;
use App\Models\User;

/**
 * 04_SECURITY_AND_PERMISSIONS.md §3.1 « Gestion des rapports » : FULL owner / FULL manager / OWN
 * employee — mais « FULL » ne couvre ici QUE la création et la consultation : aucune méthode
 * `update`/`delete` n'existe dans cette Policy, par construction (décision B, append-only,
 * aucune route ne doit jamais exister pour ces actions, cf. `AppointmentReportController`).
 */
class AppointmentReportPolicy
{
    public function viewAny(User $user): bool
    {
        return $this->hasAnyRole($user);
    }

    public function view(User $user, AppointmentReport $report): bool
    {
        if (! $this->belongsToActiveOrganization($user, $report)) {
            return false;
        }

        return $this->isOwnerOrManager($user) || $this->isAssignedEmployee($user, $report->appointment);
    }

    /**
     * La soumission n'est autorisée que pour une intervention `completed` — owner/manager pour
     * n'importe laquelle de l'organisation, employee uniquement pour les siennes.
     */
    public function create(User $user, Appointment $appointment): bool
    {
        if (! $this->appointmentBelongsToActiveOrganization($user, $appointment)) {
            return false;
        }

        if ($appointment->status !== AppointmentStatus::Completed) {
            return false;
        }

        return $this->isOwnerOrManager($user) || $this->isAssignedEmployee($user, $appointment);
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

    private function appointmentBelongsToActiveOrganization(User $user, Appointment $appointment): bool
    {
        $activeOrganizationId = $user->activeOrganization()?->id;

        return $activeOrganizationId !== null && $activeOrganizationId === $appointment->organization_id;
    }

    private function belongsToActiveOrganization(User $user, AppointmentReport $report): bool
    {
        $activeOrganizationId = $user->activeOrganization()?->id;

        return $activeOrganizationId !== null && $activeOrganizationId === $report->organization_id;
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
