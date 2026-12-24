<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use App\Models\AppointmentRequest;
use App\Models\Service;
use App\Notifications\NewJobRequestNotification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ClientAppointmentRequestController extends Controller
{
    public function create(Request $request): Response
    {
        $customer = $request->user('customer');

        $search = trim((string) $request->query('q', ''));

        return Inertia::render('client/appointment-requests/create', [
            'services' => Service::query()
                ->where('is_active', true)
                ->visibleTo($customer)
                // `LOWER(...) LIKE` plutôt que `ilike` : se comporte identiquement sur PostgreSQL
                // (production) et SQLite (suite de tests par défaut, `ilike` n'y existe pas).
                ->when($search !== '', fn ($query) => $query->whereRaw('LOWER(name) LIKE ?', ['%'.mb_strtolower($search).'%']))
                ->orderBy('name')
                ->get(['id', 'name', 'description', 'estimated_duration_minutes', 'default_price', 'currency']),
            'search' => $search,
            'preselectedServiceId' => $request->integer('service') ?: null,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $customer = $request->user('customer');

        $validated = $request->validate([
            'service_id' => [
                'required',
                'integer',
                Rule::exists('services', 'id')->where(
                    fn ($query) => $query->where('organization_id', $customer->organization_id)->where('is_active', true),
                ),
            ],
            'requested_start_at' => ['required', 'date', 'after:now'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $service = Service::findOrFail($validated['service_id']);

        abort_unless($service->isVisibleToCustomer($customer), 403);

        $appointmentRequest = AppointmentRequest::create([
            'organization_id' => $customer->organization_id,
            'customer_id' => $customer->id,
            'service_id' => $service->id,
            'requested_start_at' => $validated['requested_start_at'],
            'notes' => $validated['notes'] ?? null,
        ]);

        $appointmentRequest->organization->notifyOwners(new NewJobRequestNotification($appointmentRequest->load(['customer', 'service'])));

        Inertia::flash('toast', ['type' => 'success', 'message' => "Request sent — we'll confirm shortly."]);

        return to_route('client.appointments.index');
    }
}
