<?php

namespace App\Actions\Appointments;

use App\Actions\Appointments\Concerns\TransitionsAppointmentStatus;
use App\Enums\AppointmentStatus;
use App\Exceptions\Appointments\RequiredAppointmentPhotoMissingException;
use App\Models\Appointment;
use App\Models\User;
use App\Notifications\JobCompletedNotification;

/**
 * 06_BUSINESS_LOGIC.md §7.5 : « un rendez-vous terminé ne peut pas être modifié librement » — ce
 * statut est terminal (`AppointmentStatus::Completed->isTerminal()`), aucune autre Action ne doit
 * pouvoir en sortir.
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

        $completed = $this->applyTransition(
            $appointment,
            AppointmentStatus::Completed,
            $actor,
            'appointment.completed',
            'completed',
            // Horodatage réel, fixé côté serveur — même garde défensive que `StartAppointment`.
            extraAttributes: fn (Appointment $locked) => ['completed_at' => $locked->completed_at ?? now()],
            comment: $notes,
        );

        // Envoyé APRÈS le commit de la transaction — même principe que `ConfirmAppointment`.
        $completed->customer?->notify(new JobCompletedNotification($completed));

        return $completed;
    }
}
