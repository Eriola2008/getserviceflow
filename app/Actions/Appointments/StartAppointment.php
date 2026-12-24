<?php

namespace App\Actions\Appointments;

use App\Actions\Appointments\Concerns\TransitionsAppointmentStatus;
use App\Enums\AppointmentStatus;
use App\Exceptions\Appointments\RequiredAppointmentPhotoMissingException;
use App\Models\Appointment;
use App\Models\User;

class StartAppointment
{
    use TransitionsAppointmentStatus;

    /**
     * Photo "before" obligatoire avant de démarrer (retour terrain d'Abiola, Partie 4) :
     * vérifiée ici indépendamment de ce que montre l'interface — jamais contournable par une
     * requête directe à cette route.
     */
    public function handle(Appointment $appointment, User $actor): Appointment
    {
        if (! $appointment->photos()->where('photo_type', 'before')->exists()) {
            throw new RequiredAppointmentPhotoMissingException('before');
        }

        return $this->applyTransition(
            $appointment,
            AppointmentStatus::InProgress,
            $actor,
            'appointment.started',
            'démarrée',
            // Horodatage réel, fixé côté serveur. `??` au lieu d'une écrasement inconditionnel :
            // défense en profondeur si cette Action était un jour invoquée plus d'une fois sur la
            // même intervention (la machine d'état l'empêche déjà via `canTransitionTo()`).
            extraAttributes: fn (Appointment $locked) => ['started_at' => $locked->started_at ?? now()],
        );
    }
}
