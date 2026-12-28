<?php

namespace App\Http\Controllers;

use App\Actions\Organizations\SyncOrganizationPaymentMethods;
use App\Enums\OrganizationRole;
use App\Http\Requests\Organizations\UpdateOrganizationRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class OrganizationController extends Controller
{
    public function edit(Request $request): Response
    {
        $organization = $request->user()->activeOrganization();

        abort_if($organization === null, 403);

        // Correctif de précision (2026-12-25) : espace employé simplifié — jamais les paramètres
        // de l'organisation (nom, fuseau, coordonnées de paiement), même en lecture seule. Ce
        // n'était auparavant gardé qu'en écriture (`UpdateOrganizationRequest`) ; la vue elle-même
        // restait accessible à n'importe quel membre actif.
        abort_if($request->user()->roleInActiveOrganization() === OrganizationRole::Employee, 403);

        // `organizationDetails`, jamais `organization` : cette dernière est la prop partagée
        // globale (HandleInertiaRequests) utilisée par la sidebar — la réutiliser ici
        // l'écraserait silencieusement avec ce modèle complet dépourvu de `role`/
        // `canManageCollaborators`, cassant la navigation sur cette page précisément.
        return Inertia::render('organization/edit', [
            'organizationDetails' => [
                ...$organization->toArray(),
                'payment_methods' => $organization->paymentMethods,
                'has_active_payment_method' => $organization->hasActivePaymentMethod(),
            ],
            'canManage' => Gate::allows('manage-organization'),
        ]);
    }

    public function update(UpdateOrganizationRequest $request, SyncOrganizationPaymentMethods $syncPaymentMethods): RedirectResponse
    {
        $organization = $request->user()->activeOrganization();

        abort_if($organization === null, 403);

        $validated = $request->validated();
        $methods = $validated['payment_methods'] ?? [];
        unset($validated['payment_methods']);

        $organization->update($validated);
        $syncPaymentMethods->handle($organization, $methods);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Organization information updated.']);

        return to_route('organization.edit');
    }
}
