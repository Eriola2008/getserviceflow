<?php

namespace App\Actions\Appointments;

use App\Actions\Appointments\Concerns\TransitionsAppointmentStatus;
use App\Enums\AppointmentStatus;
use App\Exceptions\Appointments\RequiredAppointmentPhotoMissingException;
use App\Models\Appointment;
use App\Models\User;

/**
 * Marque le travail de l'employé comme terminé — passe à `awaiting_validation`, PLUS JAMAIS
 * directement `completed` (Lot 1, 2026-12-25, autorisation explicite) : seul un owner/manager
 * peut faire passer la mission à `completed` via `ValidateAppointment`, qui seul déclenche la
 * notification client. `completed_at` reste fixé ICI (horodatage réel de fin de travail par
 * l'employé, distinct de `validated_at` qui trace la validation administrative).
 */
class CompleteAppointment
{
    use TransitionsAppointmentStatus;

    /**
     * Photo "after" obligatoire avant de terminer (retour terrain d'Abiola, Partie 4) : même
     * principe que `StartAppointment` ("before").
     */
    public function handle(Appointment $appointment, User $actor, ?string $notes = null): Appointment
    {
        if (! $appointment->photos()->where('photo_type', 'after')->exists()) {
            throw new RequiredAppointmentPhotoMissingException('after');
        }

        return $this->applyTransition(
            $appointment,
            AppointmentStatus::AwaitingValidation,
            $actor,
            'appointment.awaiting_validation',
            'marked as done, awaiting validation',
            // Horodatage réel, fixé côté serveur — même garde défensive que `StartAppointment`.
            extraAttributes: fn (Appointment $locked) => ['completed_at' => $locked->completed_at ?? now()],
            comment: $notes,
        );
    }
}
