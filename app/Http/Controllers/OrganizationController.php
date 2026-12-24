<?php

namespace App\Http\Controllers;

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

        // `organizationDetails`, jamais `organization` : cette dernière est la prop partagée
        // globale (HandleInertiaRequests) utilisée par la sidebar — la réutiliser ici
        // l'écraserait silencieusement avec ce modèle complet dépourvu de `role`/
        // `canManageCollaborators`, cassant la navigation sur cette page précisément.
        return Inertia::render('organization/edit', [
            'organizationDetails' => $organization,
            'canManage' => Gate::allows('manage-organization'),
        ]);
    }

    public function update(UpdateOrganizationRequest $request): RedirectResponse
    {
        $organization = $request->user()->activeOrganization();

        abort_if($organization === null, 403);

        $organization->update($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Informations de l\'organisation mises à jour.']);

        return to_route('organization.edit');
    }
}
