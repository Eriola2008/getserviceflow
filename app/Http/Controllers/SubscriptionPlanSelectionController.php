<?php

namespace App\Http\Controllers;

use App\Actions\Organizations\StartOrganizationSubscription;
use App\Enums\SubscriptionPlan;
use App\Models\Organization;
use App\Support\TrialEligibility;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Correction explicite (audit permissions, Partie 2.1) : étape obligatoire entre la création
 * d'une organisation et le tableau de bord — l'owner DOIT choisir une formule avant d'entrer dans
 * le produit, jamais un essai Growth démarré d'office sans choix (voir `StartOrganizationSubscription`).
 *
 * L'organisation visée est celle retenue dans la session par `OrganizationCreationController::store()`
 * (`organization_pending_plan_selection`), jamais un identifiant transmis par le client — même
 * précaution que `CreateOrganization` (aucun `organization_id` acceptable depuis une requête).
 * Ce contrôleur ne traite jamais une organisation déjà pourvue d'un abonnement (idempotence :
 * redirige directement vers le tableau de bord plutôt que d'en créer un second, ce que la
 * contrainte unique `subscriptions.organization_id` refuserait de toute façon).
 */
class SubscriptionPlanSelectionController extends Controller
{
    public function create(Request $request, TrialEligibility $trialEligibility): Response|RedirectResponse
    {
        $organization = $this->pendingOrganization($request);

        if ($organization === null) {
            return to_route('dashboard');
        }

        return Inertia::render('organization/choose-plan', [
            'pendingOrganizationName' => $organization->name,
            // Correction explicite (audit permissions, Partie 2.2) : annoncé AVANT le choix de
            // formule, jamais découvert après coup — une personne qui a déjà eu un essai (ou déjà
            // payé) sait ici même qu'elle devra payer immédiatement, quelle que soit la formule
            // choisie juste en dessous.
            'eligibleForTrial' => $trialEligibility->isEligible($request->user()),
        ]);
    }

    public function store(Request $request, StartOrganizationSubscription $action): RedirectResponse
    {
        $organization = $this->pendingOrganization($request);

        if ($organization === null) {
            return to_route('dashboard');
        }

        $validated = $request->validate([
            'plan' => ['required', Rule::enum(SubscriptionPlan::class)],
        ]);

        $action->handle($organization, $request->user(), SubscriptionPlan::from($validated['plan']));

        $request->session()->forget('organization_pending_plan_selection');

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Tout est prêt — bienvenue sur ServiceFlow.']);

        return to_route('dashboard');
    }

    /**
     * Introuvable (session absente/périmée, organisation supprimée, abonnement déjà choisi par
     * un autre moyen, ou organisation n'appartenant pas à l'owner courant) -> `null`, jamais une
     * exception : l'appelant redirige alors simplement vers le tableau de bord plutôt que de
     * bloquer un utilisateur dont l'étape est déjà passée ou n'a jamais eu lieu.
     */
    private function pendingOrganization(Request $request): ?Organization
    {
        $organizationId = $request->session()->get('organization_pending_plan_selection');

        if ($organizationId === null) {
            return null;
        }

        return Organization::query()
            ->whereKey($organizationId)
            ->whereDoesntHave('subscription')
            ->whereHas('members', fn ($query) => $query
                ->where('user_id', $request->user()->id)
                ->where('role', 'owner')
                ->where('status', 'active'))
            ->first();
    }
}
