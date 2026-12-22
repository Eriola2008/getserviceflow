<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Correction explicite (audit permissions, Partie 2.1) : tant que l'owner n'a pas choisi de
 * formule pour l'organisation qu'il vient de créer (`organization_pending_plan_selection`, posé
 * par `OrganizationCreationController::store()` et retiré par `SubscriptionPlanSelectionController`
 * une fois la formule choisie), il ne doit jamais pouvoir atteindre le tableau de bord ni aucune
 * autre page tenant en contournant cette étape par une navigation directe — redirigé systémati-
 * quement vers `organization.plan.create`.
 *
 * Volontairement basé sur un drapeau de SESSION, jamais sur "cette organisation n'a-t-elle aucune
 * ligne Subscription ?" : des centaines de tests (et, en pratique, aucune organisation réelle
 * créée avant cette mission) ont des organisations sans abonnement pour des raisons sans rapport
 * avec ce parcours — un contrôle basé sur l'absence de `Subscription` les redirigerait tous à
 * tort. Limite connue et acceptée : si la session est perdue entre la création de l'organisation
 * et le choix de la formule (fermeture du navigateur, expiration de session), ce garde-fou ne
 * s'applique plus pour cette organisation précise — `EnsureSubscriptionAllowsWrites` reste alors
 * le seul filet de sécurité (permissif pour une organisation sans `Subscription`, par conception).
 */
class EnsureSubscriptionPlanChosen
{
    public function handle(Request $request, Closure $next): Response
    {
        $pendingOrganizationId = $request->session()->get('organization_pending_plan_selection');

        if ($pendingOrganizationId === null || $request->routeIs('organization.plan.*')) {
            return $next($request);
        }

        return redirect()->route('organization.plan.create');
    }
}
