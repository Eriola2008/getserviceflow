<?php

namespace App\Actions\Appointments;

use App\Enums\OrganizationRole;
use App\Models\Appointment;
use App\Models\AppointmentInternalMessage;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Notifications\InternalMessagePostedNotification;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;

/**
 * Lot 5 (2026-12-25) : poste un message et/ou une note vocale sur le fil interne d'une mission —
 * jamais visible au client. Notifie owner/manager et le(s) employé(s) assigné(s), jamais
 * l'auteur lui-même.
 */
class PostInternalMessage
{
    public function handle(Appointment $appointment, User $author, ?string $body, ?UploadedFile $voice, ?int $voiceDurationSeconds): AppointmentInternalMessage
    {
        $voiceDisk = null;
        $voicePath = null;
        $voiceMimeType = null;

        if ($voice !== null) {
            $voiceDisk = (string) config('filesystems.default');
            $voicePath = $voice->storeAs(
                "appointment-internal-messages/{$appointment->organization_id}/{$appointment->id}",
                Str::uuid()->toString().'.'.$voice->extension(),
                $voiceDisk,
            );
            $voiceMimeType = $voice->getMimeType();
        }

        $message = AppointmentInternalMessage::create([
            'organization_id' => $appointment->organization_id,
            'appointment_id' => $appointment->id,
            'author_user_id' => $author->id,
            'author_name' => $author->name,
            'body' => $body,
            'voice_disk' => $voiceDisk,
            'voice_path' => $voicePath,
            'voice_duration_seconds' => $voiceDurationSeconds,
            'voice_mime_type' => $voiceMimeType,
        ]);

        $this->notifyTeam($appointment, $author, $message);

        return $message;
    }

    private function notifyTeam(Appointment $appointment, User $author, AppointmentInternalMessage $message): void
    {
        $recipientUserIds = OrganizationMember::query()
            ->where('organization_id', $appointment->organization_id)
            ->where('status', 'active')
            ->where(fn ($query) => $query
                ->whereIn('role', [OrganizationRole::Owner, OrganizationRole::Manager])
                ->orWhereHas('appointmentAssignments', fn ($assignmentQuery) => $assignmentQuery->where('appointment_id', $appointment->id)))
            ->pluck('user_id')
            ->unique()
            ->reject(fn (int $userId) => $userId === $author->id);

        User::query()->whereIn('id', $recipientUserIds)->get()
            ->each(fn (User $user) => $user->notify(new InternalMessagePostedNotification($message)));
    }
}
