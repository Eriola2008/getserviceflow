<?php

namespace App\Actions\Appointments;

use App\Enums\PriceAdjustmentStatus;
use App\Models\ActivityLog;
use App\Models\Appointment;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Notifications\PriceAdjustmentProposedNotification;
use Illuminate\Support\Facades\DB;

/**
 * AJOUT 2 C (2026-12-25) : un employé sur place propose un nouveau prix quand le travail réel
 * diffère de la demande initiale — jamais appliqué directement à `unit_price`, en attente de
 * validation owner/manager (`ApprovePriceAdjustment`/`DeclinePriceAdjustment`). Aucun démarrage
 * tant que cette proposition reste `pending` (voir le garde-fou dans `StartAppointment`).
 */
class ProposePriceAdjustment
{
    public function handle(Appointment $appointment, User $employee, float|string $newPrice, string $reason): Appointment
    {
        $updated = DB::transaction(function () use ($appointment, $employee, $newPrice, $reason) {
            /** @var Appointment $locked */
            $locked = Appointment::query()->whereKey($appointment->id)->lockForUpdate()->firstOrFail();

            $memberId = OrganizationMember::query()
                ->where('organization_id', $locked->organization_id)
                ->where('user_id', $employee->id)
                ->value('id');

            $locked->update([
                'adjusted_price' => $newPrice,
                'adjustment_reason' => $reason,
                'price_adjusted_by' => $memberId,
                'price_adjusted_at' => now(),
                'price_adjustment_status' => PriceAdjustmentStatus::Pending,
                'price_adjustment_decline_reason' => null,
                'price_adjustment_reviewed_by' => null,
                'price_adjustment_reviewed_at' => null,
            ]);

            ActivityLog::create([
                'organization_id' => $locked->organization_id,
                'user_id' => $employee->id,
                'action' => 'appointment.price_adjustment_proposed',
                'subject_type' => Appointment::class,
                'subject_id' => $locked->id,
                'description' => "New price proposed for job \"{$locked->title}\" by {$employee->name}",
            ]);

            return $locked->fresh();
        });

        $updated->organization->notifyOwnersAndManagers(new PriceAdjustmentProposedNotification($updated));

        return $updated;
    }
}
