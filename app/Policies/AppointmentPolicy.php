<?php

namespace App\Policies;

use App\Enums\AppointmentStatus;
use App\Enums\OrganizationRole;
use App\Enums\PriceAdjustmentStatus;
use App\Models\Appointment;
use App\Models\OrganizationMember;
use App\Models\User;

/**
 * 04_SECURITY_AND_PERMISSIONS.md §3.1 « Gestion du planning (`appointments`) » : FULL owner /
 * FULL manager / employee READ (ses propres interventions uniquement) + mise à jour de statut
 * (`in_progress`/`completed` uniquement) sur ses interventions assignées. Appartenance à
 * l'organisation vérifiée avant le rôle, même patron que `ContractPolicy`/`ServicePolicy`.
 */
class AppointmentPolicy
{
    public function viewAny(User $user): bool
    {
        return $this->hasAnyRole($user);
    }

    public function view(User $user, Appointment $appointment): bool
    {
        if (! $this->belongsToActiveOrganization($user, $appointment)) {
            return false;
        }

        return $this->isOwnerOrManager($user) || $this->isAssignedEmployee($user, $appointment);
    }

    public function create(User $user): bool
    {
        return $this->isOwnerOrManager($user);
    }

    public function update(User $user, Appointment $appointment): bool
    {
        return $this->belongsToActiveOrganization($user, $appointment) && $this->isOwnerOrManager($user);
    }

    public function cancel(User $user, Appointment $appointment): bool
    {
        // Même correction que `updateStatus()` ci-dessous : `CancelAppointment` n'autorise
        // réellement l'annulation que depuis `scheduled`/`confirmed` (jamais `in_progress`/
        // `completed`, terminale) — la Policy doit refléter cette même règle, pas seulement le
        // rôle, sinon le bouton "Cancel" reste affiché sur une intervention déjà terminée.
        return $this->belongsToActiveOrganization($user, $appointment)
            && $this->isOwnerOrManager($user)
            && $appointment->status->canTransitionTo(AppointmentStatus::Cancelled);
    }

    public function reschedule(User $user, Appointment $appointment): bool
    {
        // `RescheduleAppointment` n'autorise réellement le report que depuis `scheduled`/
        // `confirmed` (même garde explicite que `CancelAppointment` ci-dessus) — la Policy doit
        // refléter cette même règle, jamais seulement le rôle.
        return $this->belongsToActiveOrganization($user, $appointment)
            && $this->isOwnerOrManager($user)
            && in_array($appointment->status, [AppointmentStatus::Scheduled, AppointmentStatus::Confirmed], true);
    }

    public function assign(User $user, Appointment $appointment): bool
    {
        return $this->belongsToActiveOrganization($user, $appointment) && $this->isOwnerOrManager($user);
    }

    /**
     * Lot 1 (validation finale isolée, 2026-12-25) : owner/manager seulement, et uniquement
     * depuis `awaiting_validation` — jamais un employé, jamais depuis un autre statut (même si
     * `AppointmentStatus::canTransitionTo()` l'autoriserait techniquement ailleurs dans le code,
     * cette action métier n'a de sens que dans ce seul cas).
     */
    public function validateCompletion(User $user, Appointment $appointment): bool
    {
        return $this->belongsToActiveOrganization($user, $appointment)
            && $this->isOwnerOrManager($user)
            && $appointment->status === AppointmentStatus::AwaitingValidation;
    }

    /**
     * Lot 1 : owner/manager seulement, et uniquement depuis `awaiting_validation` — jamais
     * confondu avec `updateStatus(..., InProgress)` générique, qui autorise AUSSI
     * `scheduled -> in_progress` (l'action "Start"), un cas totalement différent.
     */
    public function requestCorrection(User $user, Appointment $appointment): bool
    {
        return $this->belongsToActiveOrganization($user, $appointment)
            && $this->isOwnerOrManager($user)
            && $appointment->status === AppointmentStatus::AwaitingValidation;
    }

    /**
     * owner/manager : autorisés pour toute cible RÉELLEMENT atteignable depuis le statut actuel
     * (`AppointmentStatus::canTransitionTo()`, vérifié ci-dessous — jamais pour une cible
     * impossible, même si le rôle le permettrait). employee : uniquement vers `in_progress`/
     * `completed`, et uniquement sur une intervention qui lui est assignée
     * (04_SECURITY_AND_PERMISSIONS.md §3.1).
     */
    public function updateStatus(User $user, Appointment $appointment, AppointmentStatus $target): bool
    {
        if (! $this->belongsToActiveOrganization($user, $appointment)) {
            return false;
        }

        // Bug réel trouvé et corrigé (audit dashboard, mission de finalisation) : avant cette
        // correction, un owner/manager voyait un bouton "Confirm"/"Start"/"Complete" même sur une
        // intervention déjà `completed` (terminale) — la Policy approuvait n'importe quelle
        // cible sans jamais vérifier `canTransitionTo()`, l'erreur n'étant détectée qu'à
        // l'exécution réelle de l'action (`TransitionsAppointmentStatus`), jamais côté affichage.
        // Aucune machine à états dupliquée ici : seule source, `AppointmentStatus::canTransitionTo()`.
        if (! $appointment->status->canTransitionTo($target)) {
            return false;
        }

        if ($this->isOwnerOrManager($user)) {
            return true;
        }

        // Lot 1 (validation finale isolée, 2026-12-25) : un employé ne peut plus jamais atteindre
        // `completed` directement — seul `awaiting_validation`, en attendant la validation d'un
        // owner/manager (`validateCompletion()` ci-dessus).
        $employeeAllowedTargets = [AppointmentStatus::InProgress, AppointmentStatus::AwaitingValidation];

        return in_array($target, $employeeAllowedTargets, true) && $this->isAssignedEmployee($user, $appointment);
    }

    /**
     * Lot 2 (rework, AJOUT 2 C, 2026-12-25) : l'employé assigné peut proposer un nouveau prix sur
     * place, jamais après avoir démarré (le prix doit être clair pour tout le monde AVANT le
     * démarrage, voir `StartAppointment`) et jamais tant qu'une proposition précédente est encore
     * `pending` (un seul ajustement ouvert à la fois).
     */
    public function proposePriceAdjustment(User $user, Appointment $appointment): bool
    {
        return $this->belongsToActiveOrganization($user, $appointment)
            && $this->isAssignedEmployee($user, $appointment)
            && $appointment->started_at === null
            && ! in_array($appointment->status, [AppointmentStatus::Cancelled, AppointmentStatus::NoShow], true)
            && $appointment->price_adjustment_status !== PriceAdjustmentStatus::Pending;
    }

    /**
     * owner/manager seulement, et uniquement tant qu'une proposition reste `pending` — jamais sur
     * une proposition déjà tranchée (approuvée ou refusée), qui reste visible mais plus actionnable.
     */
    public function reviewPriceAdjustment(User $user, Appointment $appointment): bool
    {
        return $this->belongsToActiveOrganization($user, $appointment)
            && $this->isOwnerOrManager($user)
            && $appointment->price_adjustment_status === PriceAdjustmentStatus::Pending;
    }

    /**
     * Correctif de précision (2026-12-25) : le fil de messages avec le CLIENT (distinct du fil
     * interne `AppointmentInternalMessage`) n'est jamais accessible à un employé, pas même sur sa
     * propre mission assignée — contrairement au reste de la Policy, être l'employé assigné ne
     * suffit jamais ici. Owner/manager uniquement, pour consulter ET répondre.
     */
    public function manageClientMessages(User $user, Appointment $appointment): bool
    {
        return $this->belongsToActiveOrganization($user, $appointment) && $this->isOwnerOrManager($user);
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

    private function belongsToActiveOrganization(User $user, Appointment $appointment): bool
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
