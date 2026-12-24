<?php

namespace App\Actions\Appointments;

use App\Models\ActivityLog;
use App\Models\Appointment;
use App\Models\AppointmentAssignment;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class UnassignMemberFromAppointment
{
    public function handle(Appointment $appointment, AppointmentAssignment $assignment, User $actor): void
    {
        DB::transaction(function () use ($appointment, $assignment, $actor) {
            $assignment->delete();

            ActivityLog::create([
                'organization_id' => $appointment->organization_id,
                'user_id' => $actor->id,
                'action' => 'appointment.unassigned',
                'subject_type' => Appointment::class,
                'subject_id' => $appointment->id,
                'description' => "Membre de l'équipe retiré de la mission « {$appointment->title} » par {$actor->name}",
            ]);
        });
    }
}
