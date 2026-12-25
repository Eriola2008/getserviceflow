<?php

namespace App\Actions\Appointments;

use App\Actions\Appointments\Concerns\TransitionsAppointmentStatus;
use App\Enums\AppointmentStatus;
use App\Models\Appointment;
use App\Models\User;
use App\Notifications\JobSentBackForCorrectionNotification;

/**
 * Lot 1 (validation finale isolée, 2026-12-25) : un owner/manager refuse la validation d'une
 * mission `awaiting_validation` et la renvoie à l'employé — `awaiting_validation -> in_progress`,
 * motif obligatoire (`correction_reason`). Le client n'est jamais notifié de ce refus (il n'a
 * jamais été notifié de la fin de mission non plus, puisque seule `ValidateAppointment` le fait).
 */
class RequestAppointmentCorrection
{
    use TransitionsAppointmentStatus;

    public function handle(Appointment $appointment, User $actor, string $reason): Appointment
    {
        $updated = $this->applyTransition(
            $appointment,
            AppointmentStatus::InProgress,
            $actor,
            'appointment.correction_requested',
            'sent back for correction',
            extraAttributes: ['correction_reason' => $reason],
            comment: $reason,
        );

        // Lot 6 (2026-12-25) : l'employé assigné n'avait auparavant aucun moyen de savoir que sa
        // mission a été renvoyée pour correction, sinon en la rouvrant par hasard.
        $updated->loadMissing('assignedMembers.user');
        $updated->assignedMembers
            ->pluck('user')
            ->filter()
            ->each(fn (User $user) => $user->notify(new JobSentBackForCorrectionNotification($updated, $reason)));

        return $updated;
    }
}
