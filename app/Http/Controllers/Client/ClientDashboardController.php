<?php

namespace App\Http\Controllers\Client;

use App\Enums\InvoiceStatus;
use App\Http\Controllers\Controller;
use App\Models\Service;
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

        $nextAppointment = $customer->appointments()
            ->with(['service:id,name', 'assignedMembers.user:id,name'])
            ->whereIn('status', ['scheduled', 'confirmed', 'in_progress', 'awaiting_validation'])
            ->orderBy('scheduled_start_at')
            ->first(['id', 'title', 'scheduled_start_at', 'status', 'service_id', 'address', 'unit_price', 'tax_rate', 'currency']);

        $awaitingConfirmationCount = $customer->appointments()
            ->where('status', 'scheduled')
            ->count();

        $unpaidInvoicesCount = $customer->invoices()
            ->whereIn('status', [InvoiceStatus::Issued->value, InvoiceStatus::Sent->value])
            ->count();

        return Inertia::render('client/dashboard', [
            'customer' => [
                'name' => $customer->name,
                'first_name' => trim(explode(' ', $customer->name)[0] ?? $customer->name),
                'email' => $customer->email,
            ],
            'upcomingJobsCount' => $customer->appointments()
                ->whereIn('status', ['scheduled', 'confirmed', 'in_progress', 'awaiting_validation'])
                ->count(),
            'activeContractsCount' => $customer->contracts()->where('status', 'active')->count(),
            'unpaidInvoicesCount' => $unpaidInvoicesCount,
            'awaitingConfirmationCount' => $awaitingConfirmationCount,
            'nextAppointment' => $nextAppointment === null ? null : [
                'id' => $nextAppointment->id,
                'title' => $nextAppointment->title,
                'service_name' => $nextAppointment->service?->name,
                'scheduled_start_at' => $nextAppointment->scheduled_start_at,
                'status' => $nextAppointment->status->value,
                'status_label' => $nextAppointment->status->label(),
                'address' => $nextAppointment->address ?? $customer->address,
                'assigned_member' => $nextAppointment->assignedMembers->first()?->user->name,
                'estimated_price' => $nextAppointment->unit_price,
                'currency' => $nextAppointment->currency,
                'can' => [
                    'confirm' => $nextAppointment->status->value === 'scheduled',
                    'requestReschedule' => in_array($nextAppointment->status->value, ['scheduled', 'confirmed'], true),
                    'requestCancellation' => in_array($nextAppointment->status->value, ['scheduled', 'confirmed'], true),
                ],
            ],
            // Uniquement utile quand il n'y a aucun prochain rendez-vous (état vide) — grille de
            // services réels (jamais inventés), pour inviter à réserver plutôt que de laisser un
            // écran vide. Jamais de prix affiché ici (retour terrain, 2026-12-26) : le prix est
            // toujours fixé après par l'équipe sur la demande elle-même.
            'popularServices' => $nextAppointment === null
                ? Service::query()
                    ->where('is_active', true)
                    ->visibleTo($customer)
                    ->orderBy('name')
                    ->limit(4)
                    ->get(['id', 'name', 'icon'])
                : [],
        ]);
    }
}
