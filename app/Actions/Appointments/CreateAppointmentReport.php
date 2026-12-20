<?php

namespace App\Actions\Appointments;

use App\Models\ActivityLog;
use App\Models\Appointment;
use App\Models\AppointmentPhoto;
use App\Models\AppointmentReport;
use App\Models\Checklist;
use App\Models\User;
use Illuminate\Support\Facades\DB;

/**
 * Phase 8, décisions A/B/C/D (autorisation explicite du 2026-12-15). Append-only : cette Action
 * ne fait jamais `update()` sur un `AppointmentReport` existant, seulement `create()`. Une
 * correction est un second appel à `handle()` avec `corrects_report_id` renseigné — jamais une
 * modification du rapport corrigé, qui reste intact.
 */
class CreateAppointmentReport
{
    /**
     * @param  array{checklist_id?: int|null, notes?: string|null, checklist_answers?: array<int, array{checklist_item_id: int, checked: bool, comment?: string|null}>, corrects_report_id?: int|null}  $attributes
     */
    public function handle(Appointment $appointment, array $attributes, User $actor): AppointmentReport
    {
        return DB::transaction(function () use ($appointment, $attributes, $actor) {
            $checklistId = $attributes['checklist_id'] ?? null;
            $snapshot = null;

            // Copie figée au moment de la soumission (décision C) : relue indéfiniment ensuite,
            // jamais recalculée depuis `checklist_items` en direct.
            if ($checklistId !== null) {
                $checklist = Checklist::findOrFail($checklistId);
                $snapshot = $checklist->items()
                    ->orderBy('position')
                    ->get(['id', 'label', 'position'])
                    ->map(fn ($item) => ['id' => $item->id, 'label' => $item->label, 'position' => $item->position])
                    ->all();
            }

            $report = AppointmentReport::create([
                'appointment_id' => $appointment->id,
                'checklist_id' => $checklistId,
                'corrects_report_id' => $attributes['corrects_report_id'] ?? null,
                'submitted_by' => $actor->id,
                'notes' => $attributes['notes'] ?? null,
                'checklist_snapshot' => $snapshot,
                'checklist_answers' => $checklistId !== null ? ($attributes['checklist_answers'] ?? []) : null,
                'submitted_at' => now(),
            ]);

            // Rattachement automatique des photos de l'intervention pas encore liées à un rapport
            // (décision D) — jamais de table séparée, jamais de nouvel upload ici.
            AppointmentPhoto::where('appointment_id', $appointment->id)
                ->whereNull('appointment_report_id')
                ->update(['appointment_report_id' => $report->id]);

            ActivityLog::create([
                'organization_id' => $appointment->organization_id,
                'user_id' => $actor->id,
                'action' => $report->corrects_report_id !== null ? 'appointment_report.corrected' : 'appointment_report.submitted',
                'subject_type' => Appointment::class,
                'subject_id' => $appointment->id,
                'description' => $report->corrects_report_id !== null
                    ? "Rapport corrigé pour l'intervention « {$appointment->title} » par {$actor->name}"
                    : "Rapport soumis pour l'intervention « {$appointment->title} » par {$actor->name}",
            ]);

            return $report->fresh(['checklist', 'submittedBy', 'photos']);
        });
    }
}
