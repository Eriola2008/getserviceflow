<?php

namespace App\Actions\Appointments;

use App\Actions\Appointments\Concerns\TransitionsAppointmentStatus;
use App\Enums\AppointmentStatus;
use App\Models\Appointment;
use App\Models\User;
use App\Notifications\JobCancelledNotification;

/**
 * 06_BUSINESS_LOGIC.md §7.6 : motif conservé (`cancellation_reason`), aucun remboursement
 * automatique (aucun paiement en ligne en V1 de toute façon — hors périmètre).
 */
class CancelAppointment
{
    use TransitionsAppointmentStatus;

    public function handle(Appointment $appointment, User $actor, string $reason): Appointment
    {
        $cancelled = $this->applyTransition(
            $appointment,
            AppointmentStatus::Cancelled,
            $actor,
            'appointment.cancelled',
            'cancelled',
            ['cancellation_reason' => $reason],
            comment: $reason,
        );

        // Envoyé APRÈS le commit de la transaction — même principe que `ConfirmAppointment`.
        $cancelled->customer?->notify(new JobCancelledNotification($cancelled, $reason));

        return $cancelled;
    }
}
