<?php

namespace App\Actions\Services;

use App\Enums\ServiceVisibility;
use App\Models\ActivityLog;
use App\Models\Service;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class CreateService
{
    /**
     * @param  array{name: string, description?: string|null, default_price: float|string, default_tax_rate: float|string, currency: string, estimated_duration_minutes: int, is_active?: bool, visibility: string, customer_ids?: array<int, int>}  $attributes
     */
    public function handle(User $user, array $attributes): Service
    {
        return DB::transaction(function () use ($user, $attributes) {
            $organization = $user->activeOrganization();

            abort_if($organization === null, 403);

            $customerIds = $attributes['customer_ids'] ?? [];
            unset($attributes['customer_ids']);

            $service = Service::create([
                ...$attributes,
                'is_active' => $attributes['is_active'] ?? true,
            ]);

            if ($service->visibility === ServiceVisibility::Specific) {
                $service->customers()->sync(
                    collect($customerIds)->mapWithKeys(fn (int $customerId) => [
                        $customerId => ['organization_id' => $organization->id],
                    ]),
                );
            }

            ActivityLog::create([
                'organization_id' => $organization->id,
                'user_id' => $user->id,
                'action' => 'service.created',
                'subject_type' => Service::class,
                'subject_id' => $service->id,
                'description' => "Service \"{$service->name}\" created by {$user->name}",
            ]);

            return $service;
        });
    }
}
