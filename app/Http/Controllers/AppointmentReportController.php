<?php

namespace App\Http\Controllers;

use App\Actions\Appointments\CreateAppointmentReport;
use App\Http\Requests\Appointments\StoreAppointmentReportRequest;
use App\Models\Appointment;
use App\Models\AppointmentPhoto;
use App\Models\AppointmentReport;
use App\Models\Checklist;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Append-only (décision B) : volontairement aucune méthode `edit`/`update`/`destroy` — un
 * rapport soumis ne peut jamais être modifié ni supprimé depuis l'application.
 */
class AppointmentReportController extends Controller
{
    public function create(Request $request, int $appointment): Response
    {
        $appointment = Appointment::with('service:id,name')->findOrFail($appointment);

        Gate::authorize('create', [AppointmentReport::class, $appointment]);

        $correctsReportId = $request->integer('corrects');
        $correctedReport = null;

        if ($correctsReportId > 0) {
            $correctedReport = AppointmentReport::where('appointment_id', $appointment->id)
                ->with('checklist:id,name')
                ->findOrFail($correctsReportId);
        }

        $user = $request->user();

        return Inertia::render('appointments/reports/create', [
            'appointment' => [
                'id' => $appointment->id,
                'title' => $appointment->title,
                'service' => $appointment->service,
            ],
            // Photos déjà déposées sur l'intervention et pas encore rattachées à un rapport —
            // seront automatiquement jointes au rapport à sa soumission (décision D).
            'photos' => AppointmentPhoto::where('appointment_id', $appointment->id)
                ->whereNull('appointment_report_id')
                ->with('uploadedBy:id,name')
                ->latest('created_at')
                ->get()
                ->map(fn (AppointmentPhoto $photo) => [
                    'id' => $photo->id,
                    'original_filename' => $photo->original_filename,
                    'size_bytes' => $photo->size_bytes,
                    'created_at' => $photo->created_at,
                    'uploaded_by' => $photo->uploadedBy
                        ? ['id' => $photo->uploadedBy->id, 'name' => $photo->uploadedBy->name]
                        : null,
                    'can' => ['delete' => $user->can('delete', $photo)],
                ]),
            // Checklists actives : celles liées au service de l'intervention en priorité, plus
            // les checklists génériques (07_UI_UX_SPECIFICATIONS.md §9.5.3).
            'checklists' => Checklist::query()
                ->where('is_active', true)
                ->where(fn ($query) => $query->whereNull('service_id')->orWhere('service_id', $appointment->service_id))
                ->with('items:id,checklist_id,label,position')
                ->orderBy('name')
                ->get(['id', 'name', 'service_id']),
            'correctedReport' => $correctedReport ? [
                'id' => $correctedReport->id,
                'notes' => $correctedReport->notes,
                'checklist_id' => $correctedReport->checklist_id,
                'checklist_snapshot' => $correctedReport->checklist_snapshot,
                'checklist_answers' => $correctedReport->checklist_answers,
            ] : null,
        ]);
    }

    public function store(StoreAppointmentReportRequest $request, int $appointment, CreateAppointmentReport $action): RedirectResponse
    {
        $appointment = Appointment::findOrFail($appointment);

        Gate::authorize('create', [AppointmentReport::class, $appointment]);

        $action->handle($appointment, $request->validated(), $request->user());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Report submitted.']);

        return to_route('appointments.edit', $appointment);
    }
}
