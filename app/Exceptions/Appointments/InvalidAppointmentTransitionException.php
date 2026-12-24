<?php

namespace App\Exceptions\Appointments;

use App\Enums\AppointmentStatus;
use RuntimeException;

class InvalidAppointmentTransitionException extends RuntimeException
{
    public function __construct(public readonly AppointmentStatus $from, public readonly AppointmentStatus $to)
    {
        parent::__construct("Le passage de « {$from->label()} » à « {$to->label()} » n'est pas autorisé.");
    }
}
