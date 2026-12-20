<?php

namespace App\Actions\Appointments;

use App\Models\ActivityLog;
use App\Models\Appointment;
use App\Models\AppointmentPhoto;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Phase 7.1 : dépôt de photos depuis le terrain. Disque `local` (privé, `config/filesystems.php`)
 * exclusivement — jamais `public`, jamais d'URL directement accessible. Nom de fichier TOUJOURS
 * généré côté serveur (UUID) : le nom d'origine n'est conservé qu'à titre d'affichage
 * (`original_filename`), jamais utilisé comme chemin de stockage.
 */
class UploadAppointmentPhotos
{
    /**
     * @param  array<int, UploadedFile>  $files
     * @return Collection<int, AppointmentPhoto>
     */
    public function handle(Appointment $appointment, array $files, User $actor, ?string $photoType = null): Collection
    {
        $photos = collect($files)->map(function (UploadedFile $file) use ($appointment) {
            $path = $file->storeAs(
                "appointments/{$appointment->organization_id}/{$appointment->id}",
                Str::uuid()->toString().'.'.$file->extension(),
                'local',
            );

            return [
                'path' => $path,
                'original_filename' => Str::limit($file->getClientOriginalName(), 255, ''),
                'mime_type' => $file->getMimeType(),
                'size_bytes' => $file->getSize(),
            ];
        });

        $created = DB::transaction(function () use ($appointment, $photos, $actor, $photoType) {
            $created = $photos->map(fn (array $photo) => AppointmentPhoto::create([
                'appointment_id' => $appointment->id,
                'uploaded_by' => $actor->id,
                'disk' => 'local',
                'photo_type' => $photoType,
                ...$photo,
            ]));

            ActivityLog::create([
                'organization_id' => $appointment->organization_id,
                'user_id' => $actor->id,
                'action' => 'appointment.photo_uploaded',
                'subject_type' => Appointment::class,
                'subject_id' => $appointment->id,
                'description' => "{$created->count()} photo(s) ajoutée(s) à l'intervention « {$appointment->title} » par {$actor->name}",
            ]);

            return $created;
        });

        return $created;
    }
}
