<?php

namespace App\Actions\Checklists;

use App\Models\ActivityLog;
use App\Models\Checklist;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class ReactivateChecklist
{
    public function handle(Checklist $checklist, User $actor): Checklist
    {
        return DB::transaction(function () use ($checklist, $actor) {
            $checklist->update(['is_active' => true]);

            ActivityLog::create([
                'organization_id' => $checklist->organization_id,
                'user_id' => $actor->id,
                'action' => 'checklist.reactivated',
                'subject_type' => Checklist::class,
                'subject_id' => $checklist->id,
                'description' => "Checklist \"{$checklist->name}\" reactivated by {$actor->name}",
            ]);

            return $checklist;
        });
    }
}
