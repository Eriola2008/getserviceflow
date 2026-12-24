<?php

namespace App\Exceptions\Appointments;

use App\Enums\AppointmentStatus;
use RuntimeException;

class InvalidAppointmentTransitionException extends RuntimeException
{
    public function __construct(public readonly AppointmentStatus $from, public readonly AppointmentStatus $to)
    {
        parent::__construct("Transition from \"{$from->label()}\" to \"{$to->label()}\" is not allowed.");
    }
}
