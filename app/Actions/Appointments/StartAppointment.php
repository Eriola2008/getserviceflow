<?php

namespace App\Actions\Appointments;

use App\Actions\Appointments\Concerns\TransitionsAppointmentStatus;
use App\Enums\AppointmentStatus;
use App\Exceptions\Appointments\PendingPriceAdjustmentException;
use App\Exceptions\Appointments\RequiredAppointmentPhotoMissingException;
use App\Models\Appointment;
use App\Models\User;

class StartAppointment
{
    use TransitionsAppointmentStatus;

    /**
     * Photo "before" obligatoire avant de démarrer (retour terrain d'Abiola, Partie 4) :
     * vérifiée ici indépendamment de ce que montre l'interface — jamais contournable par une
     * requête directe à cette route. AJOUT 2 C (2026-12-25) : même garde pour une proposition
     * d'ajustement de prix encore `pending` — le prix doit être clair pour tout le monde avant
     * que le travail ne démarre.
     */
    public function handle(Appointment $appointment, User $actor): Appointment
    {
        if (! $appointment->photos()->where('photo_type', 'before')->exists()) {
            throw new RequiredAppointmentPhotoMissingException('before');
        }

        if ($appointment->hasPendingPriceAdjustment()) {
            throw new PendingPriceAdjustmentException;
        }

        return $this->applyTransition(
            $appointment,
            AppointmentStatus::InProgress,
            $actor,
            'appointment.started',
            'started',
            // Horodatage réel, fixé côté serveur. `??` au lieu d'une écrasement inconditionnel :
            // défense en profondeur si cette Action était un jour invoquée plus d'une fois sur la
            // même intervention (la machine d'état l'empêche déjà via `canTransitionTo()`).
            extraAttributes: fn (Appointment $locked) => ['started_at' => $locked->started_at ?? now()],
        );
    }
}
