<?php

namespace App\Actions\Appointments;

use App\Models\ActivityLog;
use App\Models\Appointment;
use App\Models\User;
use Illuminate\Support\Facades\DB;

/**
 * Ne touche jamais à `scheduled_start_at`/`scheduled_end_at`/`status`/prix — chacun relève d'une
 * Action dédiée (`RescheduleAppointment`, transitions de statut). Un rendez-vous terminal
 * (complété/annulé/absence) reste modifiable uniquement sur `title`/`description` — contrôlé par
 * la Policy/le contrôleur, pas ici.
 */
class UpdateAppointment
{
    /**
     * @param  array{title: string, description?: string|null, address?: string|null}  $attributes
     */
    public function handle(Appointment $appointment, array $attributes, User $actor): Appointment
    {
        return DB::transaction(function () use ($appointment, $attributes, $actor) {
            $appointment->update($attributes);

            ActivityLog::create([
                'organization_id' => $appointment->organization_id,
                'user_id' => $actor->id,
                'action' => 'appointment.updated',
                'subject_type' => Appointment::class,
                'subject_id' => $appointment->id,
                'description' => "Job \"{$appointment->title}\" updated by {$actor->name}",
            ]);

            return $appointment;
        });
    }
}
