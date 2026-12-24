<?php

namespace App\Http\Controllers;

use App\Actions\Appointments\CreateAppointment;
use App\Enums\AppointmentRequestStatus;
use App\Models\Appointment;
use App\Models\AppointmentRequest;
use App\Notifications\JobRequestApprovedNotification;
use App\Notifications\JobRequestDeclinedNotification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Demandes de mission soumises par un client depuis le portail (owner request, 2026-12-24) —
 * jamais une mission créée directement par le client : l'owner/manager garde le dernier mot
 * (approuve, ce qui crée la véritable `Appointment` via `CreateAppointment`, ou refuse).
 */
class AppointmentRequestController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('create', Appointment::class);

        $requests = AppointmentRequest::query()
            ->with(['customer:id,name', 'service:id,name'])
            ->orderByRaw("CASE WHEN status = 'pending' THEN 0 ELSE 1 END")
            ->orderByDesc('created_at')
            ->get();

        return Inertia::render('appointment-requests/index', [
            'requests' => $requests,
        ]);
    }

    public function approve(Request $request, int $appointmentRequest, CreateAppointment $action): RedirectResponse
    {
        Gate::authorize('create', Appointment::class);

        $appointmentRequest = AppointmentRequest::findOrFail($appointmentRequest);

        abort_unless($appointmentRequest->isPending(), 409);

        $appointment = $action->handle($request->user(), [
            'customer_id' => $appointmentRequest->customer_id,
            'service_id' => $appointmentRequest->service_id,
            'title' => $appointmentRequest->service?->name ?? 'Job',
            'description' => $appointmentRequest->notes,
            'scheduled_start_at' => $appointmentRequest->requested_start_at->toDateTimeString(),
        ]);

        $appointmentRequest->update([
            'status' => AppointmentRequestStatus::Approved,
            'appointment_id' => $appointment->id,
            'reviewed_at' => now(),
        ]);

        $appointmentRequest->customer->notify(new JobRequestApprovedNotification($appointmentRequest));

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Request approved and job created.']);

        return to_route('appointment-requests.index');
    }

    public function decline(int $appointmentRequest): RedirectResponse
    {
        Gate::authorize('create', Appointment::class);

        $appointmentRequest = AppointmentRequest::findOrFail($appointmentRequest);

        abort_unless($appointmentRequest->isPending(), 409);

        $appointmentRequest->update([
            'status' => AppointmentRequestStatus::Declined,
            'reviewed_at' => now(),
        ]);

        $appointmentRequest->customer->notify(new JobRequestDeclinedNotification($appointmentRequest));

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Request declined.']);

        return to_route('appointment-requests.index');
    }
}
