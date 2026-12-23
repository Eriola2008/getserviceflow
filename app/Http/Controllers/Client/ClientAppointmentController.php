<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ClientAppointmentController extends Controller
{
    public function index(Request $request): Response
    {
        $appointments = $request->user('customer')
            ->appointments()
            ->with('service:id,name')
            ->orderByDesc('scheduled_start_at')
            ->get(['id', 'title', 'scheduled_start_at', 'scheduled_end_at', 'status', 'service_id'])
            ->map(fn ($appointment) => [
                'id' => $appointment->id,
                'title' => $appointment->title,
                'service_name' => $appointment->service?->name,
                'scheduled_start_at' => $appointment->scheduled_start_at,
                'scheduled_end_at' => $appointment->scheduled_end_at,
                'status' => $appointment->status->value,
                'status_label' => $appointment->status->label(),
            ]);

        return Inertia::render('client/appointments/index', [
            'appointments' => $appointments,
        ]);
    }
}
