<?php

namespace App\Actions\Services;

use App\Models\ActivityLog;
use App\Models\Service;
use App\Models\User;
use Illuminate\Support\Facades\DB;

/**
 * 06_BUSINESS_LOGIC.md §6.3 : jamais de suppression physique depuis l'interface, seule la
 * désactivation existe. Un service désactivé n'apparaît plus dans les nouvelles réservations et ne
 * peut plus être sélectionné pour un nouveau contrat (appliqué dans StoreContractRequest), mais
 * reste visible sur les contrats existants qui le référencent.
 */
class DeactivateService
{
    public function handle(Service $service, User $actor): Service
    {
        return DB::transaction(function () use ($service, $actor) {
            $service->update(['is_active' => false]);

            ActivityLog::create([
                'organization_id' => $service->organization_id,
                'user_id' => $actor->id,
                'action' => 'service.deactivated',
                'subject_type' => Service::class,
                'subject_id' => $service->id,
                'description' => "Service \"{$service->name}\" deactivated by {$actor->name}",
            ]);

            return $service;
        });
    }
}
