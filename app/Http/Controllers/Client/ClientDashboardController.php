<?php

namespace App\Http\Controllers\Client;

use App\Enums\InvoiceStatus;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Portail client (demande du porteur du projet, 2026-12-23) : TOUJOURS `$request->user('customer')
 * ->appointments()` etc., jamais `Appointment::query()` seul — le Global Scope organisation ne
 * suffit pas à isoler un client des AUTRES clients de la même organisation, seul le filtre
 * explicite `customer_id` (porté par la relation) le garantit.
 */
class ClientDashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $customer = $request->user('customer');

        return Inertia::render('client/dashboard', [
            'customer' => [
                'name' => $customer->name,
                'email' => $customer->email,
            ],
            'upcomingAppointmentsCount' => $customer->appointments()
                ->whereIn('status', ['scheduled', 'confirmed'])
                ->count(),
            'activeContractsCount' => $customer->contracts()->where('status', 'active')->count(),
            'unpaidInvoicesCount' => $customer->invoices()
                ->whereIn('status', [InvoiceStatus::Issued->value, InvoiceStatus::Sent->value])
                ->count(),
            'nextAppointment' => $customer->appointments()
                ->with('service:id,name')
                ->whereIn('status', ['scheduled', 'confirmed'])
                ->orderBy('scheduled_start_at')
                ->first(['id', 'title', 'scheduled_start_at', 'status', 'service_id']),
        ]);
    }
}
