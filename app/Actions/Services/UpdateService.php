<?php

namespace App\Actions\Services;

use App\Enums\ServiceVisibility;
use App\Models\ActivityLog;
use App\Models\Service;
use App\Models\User;
use Illuminate\Support\Facades\DB;

/**
 * 06_BUSINESS_LOGIC.md §6.2 : la modification d'un service ne modifie jamais rétroactivement les
 * contrats existants (prix/TVA/devise contractuels conservés tels quels, §6.5) — garanti ici
 * simplement en ne touchant jamais à `contracts.*`, aucune propagation n'est implémentée.
 */
class UpdateService
{
    /**
     * @param  array{name: string, description?: string|null, default_price: float|string, default_tax_rate: float|string, currency: string, estimated_duration_minutes: int, visibility: string, customer_ids?: array<int, int>}  $attributes
     */
    public function handle(Service $service, array $attributes, User $actor): Service
    {
        return DB::transaction(function () use ($service, $attributes, $actor) {
            $customerIds = $attributes['customer_ids'] ?? [];
            unset($attributes['customer_ids']);

            $service->update($attributes);

            if ($service->visibility === ServiceVisibility::Specific) {
                $service->customers()->sync(
                    collect($customerIds)->mapWithKeys(fn (int $customerId) => [
                        $customerId => ['organization_id' => $service->organization_id],
                    ]),
                );
            } else {
                // Repli vers `All` : plus aucune ligne de ciblage ne doit survivre, sans quoi
                // repasser ensuite en `Specific` sans toucher la sélection ressusciterait un
                // ciblage obsolète que personne n'a choisi cette fois-ci.
                $service->customers()->sync([]);
            }

            ActivityLog::create([
                'organization_id' => $service->organization_id,
                'user_id' => $actor->id,
                'action' => 'service.updated',
                'subject_type' => Service::class,
                'subject_id' => $service->id,
                'description' => "Service \"{$service->name}\" updated by {$actor->name}",
            ]);

            return $service;
        });
    }
}
