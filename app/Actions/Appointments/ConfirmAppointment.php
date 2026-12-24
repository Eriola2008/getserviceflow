<?php

namespace App\Actions\Appointments;

use App\Actions\Appointments\Concerns\TransitionsAppointmentStatus;
use App\Enums\AppointmentStatus;
use App\Models\Appointment;
use App\Models\User;
use App\Notifications\AppointmentConfirmedNotification;
use Illuminate\Support\Facades\Notification;

class ConfirmAppointment
{
    use TransitionsAppointmentStatus;

    public function handle(Appointment $appointment, User $actor): Appointment
    {
        $confirmed = $this->applyTransition($appointment, AppointmentStatus::Confirmed, $actor, 'appointment.confirmed', 'confirmée');

        // Envoyé APRÈS le commit de la transaction (jamais depuis l'intérieur de
        // `applyTransition()`) : un e-mail sorti vers un tiers ne doit jamais dépendre d'une
        // transaction encore annulable — même principe que `ProcessPaddleWebhookEvent`. Jamais
        // envoyé si le client n'a pas d'e-mail renseigné (`customers.email` est nullable).
        if ($confirmed->customer?->email !== null) {
            Notification::route('mail', $confirmed->customer->email)
                ->notify(new AppointmentConfirmedNotification($confirmed));
        }

        return $confirmed;
    }
}
