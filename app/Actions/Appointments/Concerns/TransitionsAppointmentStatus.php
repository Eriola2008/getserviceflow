<?php

namespace App\Actions\Appointments\Concerns;

use App\Enums\AppointmentStatus;
use App\Exceptions\Appointments\InvalidAppointmentTransitionException;
use App\Models\ActivityLog;
use App\Models\Appointment;
use App\Models\User;
use Closure;
use Illuminate\Support\Facades\DB;

/**
 * Logique commune aux transitions de statut d'un rendez-vous (06_BUSINESS_LOGIC.md §7.3-7.7,
 * §7.9 — bornée par `AppointmentStatus::allowedTransitions()`, lui-même aligné sur
 * `03_DATABASE_SCHEMA.md` §6). Même stratégie de verrouillage que
 * `TransitionsContractStatus` (Phase 6) : verrou de ligne puis relecture du statut sous verrou.
 */
trait TransitionsAppointmentStatus
{
    /**
     * @param  array<string, mixed>|Closure(Appointment): array<string, mixed>  $extraAttributes
     */
    protected function applyTransition(
        Appointment $appointment,
        AppointmentStatus $target,
        User $actor,
        string $logAction,
        string $logVerb,
        array|Closure $extraAttributes = [],
        ?string $comment = null,
    ): Appointment {
        return DB::transaction(function () use ($appointment, $target, $actor, $logAction, $logVerb, $extraAttributes, $comment) {
            /** @var Appointment $locked */
            $locked = Appointment::query()->whereKey($appointment->id)->lockForUpdate()->firstOrFail();

            if (! $locked->status->canTransitionTo($target)) {
                throw new InvalidAppointmentTransitionException($locked->status, $target);
            }

            $resolvedExtra = $extraAttributes instanceof Closure ? $extraAttributes($locked) : $extraAttributes;
            $oldStatus = $locked->status;

            $locked->update(['status' => $target, ...$resolvedExtra]);

            $locked->statusHistory()->create([
                'organization_id' => $locked->organization_id,
                'old_status' => $oldStatus->value,
                'new_status' => $target->value,
                'changed_by' => $actor->id,
                'comment' => $comment,
            ]);

            ActivityLog::create([
                'organization_id' => $locked->organization_id,
                'user_id' => $actor->id,
                'action' => $logAction,
                'subject_type' => Appointment::class,
                'subject_id' => $locked->id,
                'description' => "Intervention « {$locked->title} » {$logVerb} par {$actor->name}",
            ]);

            return $locked->fresh();
        });
    }
}
