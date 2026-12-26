<?php

namespace App\Policies;

use App\Enums\AppointmentStatus;
use App\Enums\OrganizationRole;
use App\Models\Appointment;
use App\Models\AppointmentPhoto;
use App\Models\OrganizationMember;
use App\Models\User;

/**
 * 04_SECURITY_AND_PERMISSIONS.md §3.1 « Gestion des rapports (`appointment_reports`,
 * `report_photos`) » / « Gestion des fichiers (`files`) » documentait à l'origine FULL owner /
 * FULL manager / OWN employee pour la suppression (décision Phase 7.1). Un changement explicite
 * du 2026-12-18 avait ensuite retiré tout droit de suppression à l'employé, même sur sa propre
 * photo. **Nouveau changement explicite (retour terrain, 2026-12-26, remplace celui du
 * 2026-12-18) :** l'employé peut de nouveau supprimer SA PROPRE photo Avant/Après, mais
 * UNIQUEMENT tant que la fenêtre de prise de vue correspondante est encore ouverte — reprendre
 * une photo floue avant de valider, jamais après. Une fois la mission passée à l'étape suivante
 * (Start pour "before", Complete pour "after"), la photo redevient une preuve figée, strictement
 * owner/manager pour la suite — même règle que les photos génériques (`photo_type` NULL),
 * jamais supprimables par un employé, à aucun moment.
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

        if ($this->isOwnerOrManager($user)) {
            return true;
        }

        return $this->canEmployeeDeleteOwnPhotoDuringCaptureWindow($user, $photo);
    }

    /**
     * Retour terrain (2026-12-26) : seule SA PROPRE photo, seulement pendant la fenêtre de prise
     * de vue correspondante — jamais une photo générique (`photo_type` NULL), jamais celle d'un
     * autre employé, jamais une fois la mission passée à l'étape suivante.
     */
    private function canEmployeeDeleteOwnPhotoDuringCaptureWindow(User $user, AppointmentPhoto $photo): bool
    {
        if (! $this->isAssignedEmployee($user, $photo->appointment) || $photo->uploaded_by !== $user->id) {
            return false;
        }

        return match ($photo->photo_type) {
            'before' => in_array($photo->appointment->status, [AppointmentStatus::Scheduled, AppointmentStatus::Confirmed], true),
            'after' => $photo->appointment->status === AppointmentStatus::InProgress,
            default => false,
        };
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
