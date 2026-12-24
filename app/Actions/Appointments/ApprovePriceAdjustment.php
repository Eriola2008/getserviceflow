<?php

namespace App\Actions\Appointments;

use App\Enums\PriceAdjustmentStatus;
use App\Models\ActivityLog;
use App\Models\Appointment;
use App\Models\User;
use App\Notifications\PriceAdjustmentApprovedNotification;
use Illuminate\Support\Facades\DB;

/**
 * AJOUT 2 C (2026-12-25) : owner/manager approuve la proposition de l'employé — telle quelle, ou
 * en la corrigeant (`$correctedPrice`, remplace `adjusted_price` par sa propre valeur AVANT
 * application). Dans les deux cas, `unit_price` est mis à jour immédiatement : c'est ce qui
 * débloque `StartAppointment` (plus de proposition `pending`).
 */
class ApprovePriceAdjustment
{
    public function handle(Appointment $appointment, User $actor, ?string $correctedPrice = null): Appointment
    {
        $updated = DB::transaction(function () use ($appointment, $actor, $correctedPrice) {
            /** @var Appointment $locked */
            $locked = Appointment::query()->whereKey($appointment->id)->lockForUpdate()->firstOrFail();

            abort_unless($locked->price_adjustment_status === PriceAdjustmentStatus::Pending, 409);

            $finalPrice = $correctedPrice ?? $locked->adjusted_price;

            $locked->update([
                'unit_price' => $finalPrice,
                'adjusted_price' => $finalPrice,
                'price_adjustment_status' => PriceAdjustmentStatus::Approved,
                'price_adjustment_reviewed_by' => $actor->id,
                'price_adjustment_reviewed_at' => now(),
            ]);

            ActivityLog::create([
                'organization_id' => $locked->organization_id,
                'user_id' => $actor->id,
                'action' => 'appointment.price_adjustment_approved',
                'subject_type' => Appointment::class,
                'subject_id' => $locked->id,
                'description' => "Price adjustment for job \"{$locked->title}\" approved by {$actor->name}",
            ]);

            return $locked->fresh();
        });

        // Envoyé APRÈS le commit — même principe que `ValidateAppointment`/`AssignMemberToAppointment`.
        $updated->loadMissing('priceAdjustedBy.user', 'customer');
        $updated->priceAdjustedBy?->user?->notify(new PriceAdjustmentApprovedNotification($updated));
        $updated->customer?->notify(new PriceAdjustmentApprovedNotification($updated));

        return $updated;
    }
}
