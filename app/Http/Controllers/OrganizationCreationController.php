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

        // Correction explicite (audit permissions, Partie 2.1) : plus de redirection directe vers
        // le tableau de bord — l'organisation n'a volontairement aucun abonnement tant que l'owner
        // n'a pas choisi sa formule (`SubscriptionPlanSelectionController`), prochaine étape
        // obligatoire du parcours d'inscription.
        $request->session()->put('organization_pending_plan_selection', $organization->id);

        Inertia::flash('toast', ['type' => 'success', 'message' => "Organization \"{$organization->name}\" created."]);

        return to_route('organization.plan.create');
    }
}
