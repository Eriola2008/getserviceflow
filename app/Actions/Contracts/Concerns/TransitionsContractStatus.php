<?php

namespace App\Actions\Contracts\Concerns;

use App\Enums\ContractStatus;
use App\Exceptions\Contracts\InvalidContractTransitionException;
use App\Models\ActivityLog;
use App\Models\Contract;
use App\Models\User;
use Closure;
use Illuminate\Support\Facades\DB;

/**
 * Logique commune aux 4 transitions de statut d'un contrat (06_BUSINESS_LOGIC.md §6.6).
 *
 * Verrouillage de ligne (`lockForUpdate`) avant de vérifier la transition : protège contre deux
 * transitions concurrentes sur le même contrat (ex. deux managers cliquant simultanément) — même
 * stratégie que `UpdateOrganizationMemberRole`/`CreateCustomer` (Phases 4/5). Le statut est relu
 * sous verrou, jamais depuis l'instance potentiellement obsolète passée en paramètre.
 */
trait TransitionsContractStatus
{
    /**
     * @param  array<string, mixed>|Closure(Contract): array<string, mixed>  $extraAttributes
     */
    protected function applyTransition(
        Contract $contract,
        ContractStatus $target,
        User $actor,
        string $logAction,
        string $logVerb,
        array|Closure $extraAttributes = [],
    ): Contract {
        return DB::transaction(function () use ($contract, $target, $actor, $logAction, $logVerb, $extraAttributes) {
            /** @var Contract $locked */
            $locked = Contract::query()->whereKey($contract->id)->lockForUpdate()->firstOrFail();

            if (! $locked->status->canTransitionTo($target)) {
                throw new InvalidContractTransitionException($locked->status, $target);
            }

            $resolvedExtra = $extraAttributes instanceof Closure ? $extraAttributes($locked) : $extraAttributes;

            $locked->update(['status' => $target, ...$resolvedExtra]);

            ActivityLog::create([
                'organization_id' => $locked->organization_id,
                'user_id' => $actor->id,
                'action' => $logAction,
                'subject_type' => Contract::class,
                'subject_id' => $locked->id,
                'description' => "Contract \"{$locked->title}\" {$logVerb} by {$actor->name}",
            ]);

            return $locked->fresh();
        });
    }
}
