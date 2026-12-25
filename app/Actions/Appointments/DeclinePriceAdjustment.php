<?php

namespace App\Actions\Appointments;

use App\Enums\PriceAdjustmentStatus;
use App\Models\ActivityLog;
use App\Models\Appointment;
use App\Models\User;
use App\Notifications\PriceAdjustmentDeclinedNotification;
use Illuminate\Support\Facades\DB;

/**
 * AJOUT 2 C (2026-12-25) : owner/manager refuse la proposition de l'employé — `unit_price`
 * inchangé, le prix initialement convenu avec le client reste celui qui s'applique. Débloque
 * `StartAppointment` au même titre qu'une approbation (plus de proposition `pending`).
 */
class DeclinePriceAdjustment
{
    public function handle(Appointment $appointment, User $actor, string $reason): Appointment
    {
        $updated = DB::transaction(function () use ($appointment, $actor, $reason) {
            /** @var Appointment $locked */
            $locked = Appointment::query()->whereKey($appointment->id)->lockForUpdate()->firstOrFail();

            abort_unless($locked->price_adjustment_status === PriceAdjustmentStatus::Pending, 409);

            $locked->update([
                'price_adjustment_status' => PriceAdjustmentStatus::Declined,
                'price_adjustment_decline_reason' => $reason,
                'price_adjustment_reviewed_by' => $actor->id,
                'price_adjustment_reviewed_at' => now(),
            ]);

            ActivityLog::create([
                'organization_id' => $locked->organization_id,
                'user_id' => $actor->id,
                'action' => 'appointment.price_adjustment_declined',
                'subject_type' => Appointment::class,
                'subject_id' => $locked->id,
                'description' => "Price adjustment for job \"{$locked->title}\" declined by {$actor->name}",
            ]);

            return $locked->fresh();
        });

        $updated->loadMissing('priceAdjustedBy.user');
        $updated->priceAdjustedBy?->user?->notify(new PriceAdjustmentDeclinedNotification($updated, $reason));

        return $updated;
    }
}
