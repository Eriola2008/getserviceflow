<?php

namespace App\Http\Middleware;

use App\Models\OrganizationMember;
use App\Support\TenantContext;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Résout l'organisation active de la requête courante — jamais depuis une donnée transmise par
 * le client (header, query string, body). Résolution strictement limitée à cette requête
 * (Décision 2) :
 *
 *   1. Si la session contient un choix explicite et qu'il correspond à une adhésion active
 *      actuelle de l'utilisateur -> ce choix est utilisé.
 *   2. Sinon, si l'utilisateur a exactement une adhésion active -> ce choix unique est utilisé
 *      (déterministe : il n'y a rien d'autre à choisir, ce n'est pas un choix arbitraire).
 *   3. Dans tous les autres cas (aucune adhésion, ou plusieurs sans sélection explicite valide)
 *      -> le contexte reste non résolu. Les scopes tenant-aware se ferment alors (fail-closed).
 */
class ResolveOrganizationContext
{
    public function __construct(private TenantContext $context) {}

    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! $user) {
            $this->context->markUnresolved();

            return $next($request);
        }

        $activeMemberships = OrganizationMember::query()
            ->where('user_id', $user->id)
            ->where('status', 'active')
            ->get(['id', 'organization_id']);

        $selectedOrganizationId = $request->session()->get('current_organization_id');

        $matchesExplicitSelection = $selectedOrganizationId !== null
            && $activeMemberships->contains('organization_id', (int) $selectedOrganizationId);

        if ($matchesExplicitSelection) {
            $this->context->setOrganization((int) $selectedOrganizationId);
        } elseif ($activeMemberships->count() === 1) {
            $this->context->setOrganization((int) $activeMemberships->first()->organization_id);
        } else {
            $this->context->markUnresolved();
        }

        return $next($request);
    }
}
