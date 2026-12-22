<?php

namespace App\Actions\Checklists;

use App\Models\ActivityLog;
use App\Models\Checklist;
use App\Models\User;
use Illuminate\Support\Facades\DB;

/**
 * Jamais de suppression physique — seule la désactivation existe (même patron que
 * `DeactivateService`). Une checklist désactivée ne peut plus être choisie pour une NOUVELLE
 * soumission de rapport, mais les rapports déjà soumis qui la référencent restent intégralement
 * lisibles via leur `checklist_snapshot` (décision C).
 */
class DeactivateChecklist
{
    public function handle(Checklist $checklist, User $actor): Checklist
    {
        return DB::transaction(function () use ($checklist, $actor) {
            $checklist->update(['is_active' => false]);

            ActivityLog::create([
                'organization_id' => $checklist->organization_id,
                'user_id' => $actor->id,
                'action' => 'checklist.deactivated',
                'subject_type' => Checklist::class,
                'subject_id' => $checklist->id,
                'description' => "Checklist \"{$checklist->name}\" deactivated by {$actor->name}",
            ]);

            return $checklist;
        });
    }
}
