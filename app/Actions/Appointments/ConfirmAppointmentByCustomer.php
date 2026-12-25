<?php

namespace App\Actions\Appointments;

use App\Enums\AppointmentStatus;
use App\Exceptions\Appointments\InvalidAppointmentTransitionException;
use App\Models\ActivityLog;
use App\Models\Appointment;
use App\Notifications\JobConfirmedByCustomerNotification;
use Illuminate\Support\Facades\DB;

/**
 * The client-portal equivalent of `ConfirmAppointment` — same status transition
 * (`Scheduled -> Confirmed`), but the actor is a `Customer`, never a `User`, so it can't reuse
 * `TransitionsAppointmentStatus` (built around an owner/employee actor for `changed_by`/
 * `activity_logs.user_id`, both left `null` here instead).
 */
class ConfirmAppointmentByCustomer
{
    public function handle(Appointment $appointment): Appointment
    {
        $confirmed = DB::transaction(function () use ($appointment) {
            /** @var Appointment $locked */
            $locked = Appointment::query()->whereKey($appointment->id)->lockForUpdate()->firstOrFail();

            if (! $locked->status->canTransitionTo(AppointmentStatus::Confirmed)) {
                throw new InvalidAppointmentTransitionException($locked->status, AppointmentStatus::Confirmed);
            }

            $oldStatus = $locked->status;
            $locked->update(['status' => AppointmentStatus::Confirmed]);

            $locked->statusHistory()->create([
                'organization_id' => $locked->organization_id,
                'old_status' => $oldStatus->value,
                'new_status' => AppointmentStatus::Confirmed->value,
                'changed_by' => null,
                'comment' => 'Confirmed by the customer from the client portal.',
            ]);

            ActivityLog::create([
                'organization_id' => $locked->organization_id,
                'user_id' => null,
                'action' => 'appointment.confirmed_by_customer',
                'subject_type' => Appointment::class,
                'subject_id' => $locked->id,
                'description' => "Job \"{$locked->title}\" confirmed by the customer",
            ]);

            return $locked->fresh();
        });

        $confirmed->organization->notifyOwnersAndManagers(new JobConfirmedByCustomerNotification($confirmed));

        return $confirmed;
    }
}
