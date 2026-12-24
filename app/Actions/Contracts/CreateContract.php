<?php

namespace App\Actions\Contracts;

use App\Models\ActivityLog;
use App\Models\Contract;
use App\Models\User;
use App\Notifications\ContractAwaitingSignatureNotification;
use Illuminate\Support\Facades\DB;

class CreateContract
{
    /**
     * @param  array{customer_id: int, service_id: int, title: string, unit_price: float|string, tax_rate: float|string, currency: string, start_date: string, end_date?: string|null, notes?: string|null, schedule: array{frequency: string, recurrence_rule: array<string, mixed>, start_date: string, end_date?: string|null, start_time: string}}  $attributes
     */
    public function handle(User $user, array $attributes): Contract
    {
        $contract = DB::transaction(function () use ($user, $attributes) {
            $organization = $user->activeOrganization();

            abort_if($organization === null, 403);

            $scheduleAttributes = $attributes['schedule'];
            unset($attributes['schedule']);

            $contract = Contract::create($attributes);

            $contract->schedules()->create([
                ...$scheduleAttributes,
                'is_active' => true,
            ]);

            ActivityLog::create([
                'organization_id' => $organization->id,
                'user_id' => $user->id,
                'action' => 'contract.created',
                'subject_type' => Contract::class,
                'subject_id' => $contract->id,
                'description' => "Contract \"{$contract->title}\" created by {$user->name}",
            ]);

            return $contract->fresh('activeSchedule');
        });

        // Envoyé APRÈS le commit de la transaction — même principe que `ConfirmAppointment`.
        $contract->customer?->notify(new ContractAwaitingSignatureNotification($contract));

        return $contract;
    }
}
