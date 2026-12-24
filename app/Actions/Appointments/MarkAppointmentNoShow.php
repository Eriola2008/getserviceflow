<?php

namespace App\Actions\Appointments;

use App\Actions\Appointments\Concerns\TransitionsAppointmentStatus;
use App\Enums\AppointmentStatus;
use App\Models\Appointment;
use App\Models\User;

class MarkAppointmentNoShow
{
    use TransitionsAppointmentStatus;

    public function handle(Appointment $appointment, User $actor): Appointment
    {
        return $this->applyTransition($appointment, AppointmentStatus::NoShow, $actor, 'appointment.no_show', 'marquée comme absence client');
    }
}
