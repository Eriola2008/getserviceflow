<?php

namespace App\Actions\Appointments;

use App\Actions\Appointments\Concerns\TransitionsAppointmentStatus;
use App\Enums\AppointmentStatus;
use App\Models\Appointment;
use App\Models\User;

class ConfirmAppointment
{
    use TransitionsAppointmentStatus;

    public function handle(Appointment $appointment, User $actor): Appointment
    {
        return $this->applyTransition($appointment, AppointmentStatus::Confirmed, $actor, 'appointment.confirmed', 'confirmée');
    }
}
