<?php

namespace App\Actions\Appointments;

use App\Actions\Appointments\Concerns\TransitionsAppointmentStatus;
use App\Enums\AppointmentStatus;
use App\Models\Appointment;
use App\Models\User;
use App\Notifications\JobCompletedNotification;

/**
 * Lot 1 (validation finale isolée, 2026-12-25) : seule action qui fait passer une mission à
 * `completed` — `awaiting_validation -> completed`, réservée à owner/manager (voir
 * `AppointmentPolicy::validateCompletion()`). C'est aussi la SEULE action qui notifie le client
 * que son service est terminé : jamais avant, jamais depuis `CompleteAppointment` (qui ne fait
 * que passer la mission en attente de validation).
 */
class ValidateAppointment
{
    use TransitionsAppointmentStatus;

    public function handle(Appointment $appointment, User $actor): Appointment
    {
        $validated = $this->applyTransition(
            $appointment,
            AppointmentStatus::Completed,
            $actor,
            'appointment.validated',
            'validated and completed',
            extraAttributes: ['validated_at' => now(), 'validated_by' => $actor->id],
        );

        // Envoyé APRÈS le commit de la transaction — même principe que `ConfirmAppointment`.
        $validated->customer?->notify(new JobCompletedNotification($validated));

        return $validated;
    }
}
