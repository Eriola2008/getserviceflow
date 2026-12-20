<?php

namespace App\Actions\Appointments;

use App\Models\ActivityLog;
use App\Models\Appointment;
use App\Models\AppointmentPhoto;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class DeleteAppointmentPhoto
{
    public function handle(AppointmentPhoto $photo, User $actor): void
    {
        DB::transaction(function () use ($photo, $actor) {
            ActivityLog::create([
                'organization_id' => $photo->organization_id,
                'user_id' => $actor->id,
                'action' => 'appointment.photo_deleted',
                'subject_type' => Appointment::class,
                'subject_id' => $photo->appointment_id,
                'description' => "Photo « {$photo->original_filename} » supprimée par {$actor->name}",
            ]);

            $photo->delete();
        });

        Storage::disk($photo->disk)->delete($photo->path);
    }
}
