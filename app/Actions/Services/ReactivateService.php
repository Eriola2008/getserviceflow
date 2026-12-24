<?php

namespace App\Actions\Services;

use App\Models\ActivityLog;
use App\Models\Service;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class ReactivateService
{
    public function handle(Service $service, User $actor): Service
    {
        return DB::transaction(function () use ($service, $actor) {
            $service->update(['is_active' => true]);

            ActivityLog::create([
                'organization_id' => $service->organization_id,
                'user_id' => $actor->id,
                'action' => 'service.reactivated',
                'subject_type' => Service::class,
                'subject_id' => $service->id,
                'description' => "Service \"{$service->name}\" reactivated by {$actor->name}",
            ]);

            return $service;
        });
    }
}
