<?php

namespace App\Actions\Appointments;

use App\Actions\Appointments\Concerns\TransitionsAppointmentStatus;
use App\Enums\AppointmentStatus;
use App\Models\Appointment;
use App\Models\User;

/**
 * 06_BUSINESS_LOGIC.md §7.6 : motif conservé (`cancellation_reason`), aucun remboursement
 * automatique (aucun paiement en ligne en V1 de toute façon — hors périmètre).
 */
class CancelAppointment
{
    use TransitionsAppointmentStatus;

    public function handle(Appointment $appointment, User $actor, string $reason): Appointment
    {
        return $this->applyTransition(
            $appointment,
            AppointmentStatus::Cancelled,
            $actor,
            'appointment.cancelled',
            'cancelled',
            ['cancellation_reason' => $reason],
            comment: $reason,
        );
    }
}
