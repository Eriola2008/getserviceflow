<?php

namespace App\Http\Middleware;

use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Support\TenantContext;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Rejette l'accès si aucun contexte tenant n'a été résolu, ou si l'organisation résolue n'est
 * pas active (suspendue/archivée). Une route protégée par ce middleware est par définition une
 * route tenant-aware : l'absence de contexte y est traitée comme un refus, pas comme un "passage".
 *
 * Message explicite distinct (demande du porteur du projet, 2026-12-24) pour le cas le plus
 * courant d'un employé bloqué par `SyncEmployeeAccessWithPlanLimit` (rétrogradation de formule) :
 * `ResolveOrganizationContext` ne considère QUE les adhésions actives, donc un tel employé n'a
 * JAMAIS de contexte résolu et atterrit ici en premier (avant `EnsureAccountIsActive`, qui ne voit
 * donc jamais ce cas précis) — voir `OrganizationMember::isPlanLimitSuspended()`.
 */
class EnsureOrganizationIsActive
{
    public function __construct(private TenantContext $context) {}

    public function handle(Request $request, Closure $next): Response
    {
        if (! $this->context->hasContext()) {
            $this->abortForUnresolvedContext($request);
        }

        if ($this->context->isSystemContext()) {
            return $next($request);
        }

        $organization = Organization::find($this->context->organizationId());

        if (! $organization || ! $organization->isActive()) {
            abort(403, 'This organization is not active.');
        }

        return $next($request);
    }

    private function abortForUnresolvedContext(Request $request): never
    {
        $user = $request->user();

        if ($user !== null) {
            $memberships = OrganizationMember::query()->where('user_id', $user->id)->get();

            if ($memberships->count() === 1 && $memberships->first()->isPlanLimitSuspended()) {
                abort(403, 'Your account was deactivated because your organization downgraded its subscription plan below its number of active employees. Ask your organization owner to upgrade the plan to regain access.');
            }
        }

        abort(403, 'No active organization, or an ambiguous context.');
    }
}
