<?php

namespace App\Actions\Appointments;

use App\Actions\Appointments\Concerns\TransitionsAppointmentStatus;
use App\Enums\AppointmentStatus;
use App\Models\Appointment;
use App\Models\User;
use App\Notifications\AppointmentConfirmedNotification;

class ConfirmAppointment
{
    use TransitionsAppointmentStatus;

    public function handle(Appointment $appointment, User $actor): Appointment
    {
        $confirmed = $this->applyTransition($appointment, AppointmentStatus::Confirmed, $actor, 'appointment.confirmed', 'confirmed');

        // Envoyé APRÈS le commit de la transaction (jamais depuis l'intérieur de
        // `applyTransition()`) : un e-mail sorti vers un tiers ne doit jamais dépendre d'une
        // transaction encore annulable — même principe que `ProcessPaddleWebhookEvent`. Notifie le
        // vrai modèle `Customer` (jamais une route anonyme) pour que `database`/`webpush`
        // fonctionnent même quand `customers.email` est nul — `via()` exclut `mail` lui-même
        // dans ce cas.
        $confirmed->customer?->notify(new AppointmentConfirmedNotification($confirmed));

        return $confirmed;
    }
}
