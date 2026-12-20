<?php

namespace App\Policies;

use App\Enums\OrganizationRole;
use App\Models\Appointment;
use App\Models\AppointmentPhoto;
use App\Models\OrganizationMember;
use App\Models\User;

/**
 * 04_SECURITY_AND_PERMISSIONS.md §3.1 « Gestion des rapports (`appointment_reports`,
 * `report_photos`) » / « Gestion des fichiers (`files`) » documentait à l'origine FULL owner /
 * FULL manager / OWN employee pour la suppression (décision Phase 7.1). **Changement explicite
 * (retour terrain d'Abiola, remplace la décision Phase 7.1 ci-dessus) :** une employée ne peut
 * plus supprimer AUCUNE photo après son envoi, pas même la sienne — les photos Avant/Après sont
 * une preuve de travail qui ne doit jamais pouvoir disparaître une fois transmise. Suppression
 * désormais strictement réservée à owner/manager (FULL/FULL/NONE, même patron que les factures).
 * Consultation/dépôt restent inchangés : un employé ne peut consulter/déposer des photos que sur
 * une intervention qui lui est assignée (jamais un accès général).
 */
class AppointmentPhotoPolicy
{
    public function viewAny(User $user, Appointment $appointment): bool
    {
        if (! $this->appointmentBelongsToActiveOrganization($user, $appointment)) {
            return false;
        }

        return $this->isOwnerOrManager($user) || $this->isAssignedEmployee($user, $appointment);
    }

    public function view(User $user, AppointmentPhoto $photo): bool
    {
        if (! $this->belongsToActiveOrganization($user, $photo)) {
            return false;
        }

        return $this->isOwnerOrManager($user) || $this->isAssignedEmployee($user, $photo->appointment);
    }

    public function create(User $user, Appointment $appointment): bool
    {
        if (! $this->appointmentBelongsToActiveOrganization($user, $appointment)) {
            return false;
        }

        return $this->isOwnerOrManager($user) || $this->isAssignedEmployee($user, $appointment);
    }

    public function delete(User $user, AppointmentPhoto $photo): bool
    {
        if (! $this->belongsToActiveOrganization($user, $photo)) {
            return false;
        }

        // Owner/manager uniquement — un employé ne peut plus jamais supprimer une photo, même la
        // sienne, une fois envoyée (voir note de classe ci-dessus).
        return $this->isOwnerOrManager($user);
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

    private function belongsToActiveOrganization(User $user, AppointmentPhoto $photo): bool
    {
        $activeOrganizationId = $user->activeOrganization()?->id;

        return $activeOrganizationId !== null && $activeOrganizationId === $photo->organization_id;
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
