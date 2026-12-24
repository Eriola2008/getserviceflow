<?php

namespace App\Actions\Contracts;

use App\Models\ActivityLog;
use App\Models\Contract;
use App\Models\User;
use Illuminate\Support\Facades\DB;

/**
 * 06_BUSINESS_LOGIC.md §6.5 : modifier un contrat existant reste possible (ex. renégociation) mais
 * ne doit jamais réécrire rétroactivement des interventions déjà réalisées/facturées — aucune
 * propagation vers `appointments`/`invoices` n'existe encore (Phase 7/9), donc rien à préserver
 * activement ici au-delà de ne jamais toucher au catalogue `services.*`.
 *
 * La règle de récurrence active est éditée en place (décision confirmée : une seule règle active
 * par contrat, §6.7) — pas de création d'une seconde ligne `contract_schedules`.
 */
class UpdateContract
{
    /**
     * @param  array{title: string, unit_price: float|string, tax_rate: float|string, currency: string, start_date: string, end_date?: string|null, notes?: string|null, schedule: array{frequency: string, recurrence_rule: array<string, mixed>, start_date: string, end_date?: string|null, start_time: string}}  $attributes
     */
    public function handle(Contract $contract, array $attributes, User $actor): Contract
    {
        return DB::transaction(function () use ($contract, $attributes, $actor) {
            $scheduleAttributes = $attributes['schedule'];
            unset($attributes['schedule']);

            $contract->update($attributes);

            $activeSchedule = $contract->activeSchedule()->first();

            if ($activeSchedule !== null) {
                $activeSchedule->update($scheduleAttributes);
            } else {
                $contract->schedules()->create([...$scheduleAttributes, 'is_active' => true]);
            }

            ActivityLog::create([
                'organization_id' => $contract->organization_id,
                'user_id' => $actor->id,
                'action' => 'contract.updated',
                'subject_type' => Contract::class,
                'subject_id' => $contract->id,
                'description' => "Contrat « {$contract->title} » modifié par {$actor->name}",
            ]);

            return $contract->fresh('activeSchedule');
        });
    }
}
