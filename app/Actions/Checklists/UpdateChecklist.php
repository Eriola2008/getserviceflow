<?php

namespace App\Actions\Checklists;

use App\Models\ActivityLog;
use App\Models\Checklist;
use App\Models\User;
use Illuminate\Support\Facades\DB;

/**
 * Remplace intégralement les éléments (suppression puis recréation) plutôt que de tenter une
 * fusion fine : plus simple, et sans conséquence sur l'historique — les rapports déjà soumis ne
 * référencent jamais `checklist_items` par FK, seulement une copie figée
 * (`appointment_reports.checklist_snapshot`, décision C).
 */
class UpdateChecklist
{
    /**
     * @param  array{name: string, service_id?: int|null, items: array<int, array{label: string}>}  $attributes
     */
    public function handle(Checklist $checklist, array $attributes, User $actor): Checklist
    {
        return DB::transaction(function () use ($checklist, $attributes, $actor) {
            $items = $attributes['items'];
            unset($attributes['items']);

            $checklist->update($attributes);

            $checklist->items()->delete();

            foreach (array_values($items) as $position => $item) {
                $checklist->items()->create([
                    'label' => $item['label'],
                    'position' => $position,
                ]);
            }

            ActivityLog::create([
                'organization_id' => $checklist->organization_id,
                'user_id' => $actor->id,
                'action' => 'checklist.updated',
                'subject_type' => Checklist::class,
                'subject_id' => $checklist->id,
                'description' => "Checklist « {$checklist->name} » modifiée par {$actor->name}",
            ]);

            return $checklist->fresh('items');
        });
    }
}
