<?php

namespace App\Http\Controllers\Client;

use App\Enums\InvoiceStatus;
use App\Http\Controllers\Controller;
use App\Models\Service;
use App\Support\TenantContext;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Un seul espace client (retour terrain, 2026-12-26) : `/client` est désormais LE point d'entrée
 * unique de tout le site, sans middleware d'authentification — ce contrôleur décide lui-même
 * quoi afficher selon l'état exact du visiteur :
 *   1. invité (jamais connecté) -> assistant d'auto-inscription + annuaire des entreprises ;
 *   2. connecté mais `join_status` encore `pending`/`declined` -> écran de statut, jamais le
 *      vrai tableau de bord (voir `EnsureCustomerJoinAccepted`, qui bloque les AUTRES routes
 *      clientes de la même façon) ;
 *   3. connecté et accepté (ou client historique, `join_status` `NULL`) -> tableau de bord réel,
 *      comportement inchangé depuis avant cette mission.
 *
 * TOUJOURS `$customer->appointments()` etc., jamais `Appointment::query()` seul — voir la note
 * historique plus bas, toujours valable pour l'état 3.
 */
class ClientDashboardController extends Controller
{
    public function __construct(private readonly TenantContext $tenantContext) {}

    public function index(Request $request): Response
    {
        $customer = $request->user('customer');

        if ($customer === null) {
            return Inertia::render('client/guest-landing', [
                'organizations' => app(ClientSelfRegistrationController::class)->organizations($request),
                'search' => trim((string) $request->query('q', '')),
            ]);
        }

        if (! $customer->hasAcceptedJoinRequest()) {
            return Inertia::render('client/join-request-status', [
                'organization' => [
                    'name' => $customer->organization->name,
                ],
                'status' => $customer->join_status->value,
                'requestedAt' => $customer->join_requested_at,
            ]);
        }

        // Pas de middleware `tenant.client` sur cette route (voir la note de classe) : le
        // TenantContext doit être résolu manuellement ici, exactement ce que ferait
        // `ResolveClientTenantContext` — nécessaire pour `Service::query()` (`visibleTo()`) plus
        // bas, scopée par organisation via `BelongsToOrganization`.
        $this->tenantContext->setOrganization($customer->organization_id);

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
