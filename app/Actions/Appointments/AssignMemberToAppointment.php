<?php

namespace App\Actions\Appointments;

use App\Exceptions\Appointments\AppointmentConflictException;
use App\Models\ActivityLog;
use App\Models\Appointment;
use App\Models\AppointmentAssignment;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Notifications\AppointmentAssignedNotification;
use Illuminate\Support\Facades\DB;

/**
 * 06_BUSINESS_LOGIC.md §8.3 : empêche deux rendez-vous incompatibles d'occuper simultanément la
 * même ressource (un collaborateur). Verrouillage de la ligne `organization_members` concernée EN
 * PREMIER — même stratégie que `CreateCustomer` (Phase 4) verrouillant `organizations` avant de
 * compter : sérialise toute affectation concurrente de CE collaborateur précis, puisqu'aucune ligne
 * `appointment_assignments` n'existe encore à verrouiller pour la nouvelle affectation elle-même.
 */
class AssignMemberToAppointment
{
    public function handle(Appointment $appointment, int $organizationMemberId, User $actor): AppointmentAssignment
    {
        $assignment = DB::transaction(function () use ($appointment, $organizationMemberId, $actor) {
            OrganizationMember::query()->whereKey($organizationMemberId)->lockForUpdate()->firstOrFail();

            $appointment->loadMissing('assignments');

            $overlapping = AppointmentAssignment::query()
                ->where('organization_member_id', $organizationMemberId)
                ->where('appointment_id', '!=', $appointment->id)
                ->whereHas('appointment', function ($query) use ($appointment) {
                    $query->whereNotIn('status', ['cancelled', 'no_show'])
                        ->where('scheduled_start_at', '<', $appointment->scheduled_end_at)
                        ->where('scheduled_end_at', '>', $appointment->scheduled_start_at);
                })
                ->exists();

            if ($overlapping) {
                throw new AppointmentConflictException;
            }

            $assignment = $appointment->assignments()->create([
                'organization_id' => $appointment->organization_id,
                'organization_member_id' => $organizationMemberId,
                'assigned_at' => now(),
            ]);

            ActivityLog::create([
                'organization_id' => $appointment->organization_id,
                'user_id' => $actor->id,
                'action' => 'appointment.assigned',
                'subject_type' => Appointment::class,
                'subject_id' => $appointment->id,
                'description' => "Membre de l'équipe affecté à la mission « {$appointment->title} » par {$actor->name}",
            ]);

            return $assignment;
        });

        // Envoyé APRÈS le commit de la transaction (jamais depuis l'intérieur du closure
        // ci-dessus) — même principe que `ConfirmAppointment` : une notification vers un tiers ne
        // doit jamais dépendre d'une transaction encore annulable.
        $assignment->loadMissing('organizationMember.user');
        $assignment->organizationMember->user?->notify(new AppointmentAssignedNotification($appointment));

        return $assignment;
    }
}
