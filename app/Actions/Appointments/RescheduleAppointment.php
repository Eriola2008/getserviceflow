<?php

namespace App\Actions\Appointments;

use App\Enums\AppointmentStatus;
use App\Exceptions\Appointments\InvalidAppointmentTransitionException;
use App\Models\ActivityLog;
use App\Models\Appointment;
use App\Models\User;
use App\Notifications\JobRescheduledNotification;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

/**
 * 06_BUSINESS_LOGIC.md §7.8 : opération contrôlée distincte d'une simple modification de champ —
 * l'ancien rendez-vous est marqué `cancelled` (aucun statut `rescheduled` séparé, absent de
 * l'énumération faisant foi, `03_DATABASE_SCHEMA.md` §6) et relié au nouveau via
 * `rescheduled_to_appointment_id` (décision Phase 7, autorisation explicite). L'historique initial
 * reste entièrement accessible (jamais supprimé, jamais modifié hors son statut et ce lien).
 *
 * Ne construit pas sur `TransitionsAppointmentStatus` : cette opération crée une seconde ressource
 * dans la même transaction verrouillée, ce que le patron générique de transition simple ne couvre
 * pas proprement.
 */
class RescheduleAppointment
{
    public function handle(Appointment $appointment, Carbon $newStart, User $actor, ?string $reason = null): Appointment
    {
        $new = DB::transaction(function () use ($appointment, $newStart, $actor, $reason) {
            /** @var Appointment $locked */
            $locked = Appointment::query()->whereKey($appointment->id)->lockForUpdate()->firstOrFail();

            // Seul un rendez-vous non terminal et pas déjà en cours peut être déplacé.
            if (! in_array($locked->status, [AppointmentStatus::Scheduled, AppointmentStatus::Confirmed], true)) {
                throw new InvalidAppointmentTransitionException($locked->status, AppointmentStatus::Cancelled);
            }

            $durationMinutes = (int) $locked->scheduled_start_at->diffInMinutes($locked->scheduled_end_at);
            $newEnd = $newStart->copy()->addMinutes($durationMinutes);

            $new = Appointment::create([
                'customer_id' => $locked->customer_id,
                'contract_id' => $locked->contract_id,
                'service_id' => $locked->service_id,
                'title' => $locked->title,
                'description' => $locked->description,
                'unit_price' => $locked->unit_price,
                'tax_rate' => $locked->tax_rate,
                'currency' => $locked->currency,
                'scheduled_start_at' => $newStart,
                'scheduled_end_at' => $newEnd,
                'status' => AppointmentStatus::Scheduled,
                'created_by' => $actor->id,
            ]);

            // Reprend les mêmes affectations que l'intervention d'origine.
            foreach ($locked->assignments as $assignment) {
                $new->assignments()->create([
                    'organization_id' => $new->organization_id,
                    'organization_member_id' => $assignment->organization_member_id,
                    'assigned_at' => now(),
                ]);
            }

            $oldStatus = $locked->status;
            $cancellationReason = $reason ?? 'Rescheduled to another date.';

            $locked->update([
                'status' => AppointmentStatus::Cancelled,
                'cancellation_reason' => $cancellationReason,
                'rescheduled_to_appointment_id' => $new->id,
            ]);

            $locked->statusHistory()->create([
                'organization_id' => $locked->organization_id,
                'old_status' => $oldStatus->value,
                'new_status' => AppointmentStatus::Cancelled->value,
                'changed_by' => $actor->id,
                'comment' => $cancellationReason,
            ]);

            ActivityLog::create([
                'organization_id' => $locked->organization_id,
                'user_id' => $actor->id,
                'action' => 'appointment.rescheduled',
                'subject_type' => Appointment::class,
                'subject_id' => $locked->id,
                'description' => "Job \"{$locked->title}\" rescheduled by {$actor->name}",
            ]);

            return $new;
        });

        // Envoyé APRÈS le commit de la transaction — même principe que `ConfirmAppointment`.
        $new->customer?->notify(new JobRescheduledNotification($new));

        return $new;
    }
}
