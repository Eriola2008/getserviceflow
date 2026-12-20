<?php

namespace App\Http\Controllers;

use App\Actions\Organizations\CreateOrganization;
use App\Http\Requests\Organizations\CreateOrganizationRequest;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Hors du groupe de middleware `tenant` par conception : l'utilisateur qui crée sa première
 * organisation n'en a par définition aucune à résoudre pour l'instant.
 */
class OrganizationCreationController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('organization/create');
    }

    public function store(CreateOrganizationRequest $request, CreateOrganization $action): RedirectResponse
    {
        $organization = $action->handle($request->user(), $request->validated());

        $request->session()->put('current_organization_id', $organization->id);

        Inertia::flash('toast', ['type' => 'success', 'message' => "Organization \"{$organization->name}\" created."]);

        return to_route('dashboard');
    }
}
