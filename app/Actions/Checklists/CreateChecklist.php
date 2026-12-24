<?php

namespace App\Actions\Checklists;

use App\Models\ActivityLog;
use App\Models\Checklist;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class CreateChecklist
{
    /**
     * @param  array{name: string, service_id?: int|null, items: array<int, array{label: string}>}  $attributes
     */
    public function handle(User $user, array $attributes): Checklist
    {
        return DB::transaction(function () use ($user, $attributes) {
            $organization = $user->activeOrganization();

            abort_if($organization === null, 403);

            $items = $attributes['items'];
            unset($attributes['items']);

            $checklist = Checklist::create([
                ...$attributes,
                'is_active' => true,
            ]);

            foreach (array_values($items) as $position => $item) {
                $checklist->items()->create([
                    'label' => $item['label'],
                    'position' => $position,
                ]);
            }

            ActivityLog::create([
                'organization_id' => $organization->id,
                'user_id' => $user->id,
                'action' => 'checklist.created',
                'subject_type' => Checklist::class,
                'subject_id' => $checklist->id,
                'description' => "Checklist \"{$checklist->name}\" created by {$user->name}",
            ]);

            return $checklist->fresh('items');
        });
    }
}
