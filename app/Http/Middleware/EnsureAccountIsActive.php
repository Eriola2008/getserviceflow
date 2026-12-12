<?php

namespace App\Http\Middleware;

use App\Models\OrganizationMember;
use App\Support\TenantContext;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Revérifie que l'adhésion de l'utilisateur à l'organisation résolue est toujours active —
 * défense en profondeur (Décision 5) : même si ResolveOrganizationContext a validé ce point
 * au début de la requête, cette seconde vérification protège contre tout changement d'état
 * intervenu entre-temps et contre toute logique future qui résoudrait le contexte autrement.
 */
class EnsureAccountIsActive
{
    public function __construct(private TenantContext $context) {}

    public function handle(Request $request, Closure $next): Response
    {
        if ($this->context->isSystemContext()) {
            return $next($request);
        }

        $user = $request->user();

        if (! $user || ! $this->context->hasContext()) {
            abort(403, 'Compte ou contexte invalide.');
        }

        $membership = OrganizationMember::query()
            ->where('user_id', $user->id)
            ->where('organization_id', $this->context->organizationId())
            ->first();

        if (! $membership || ! $membership->isActive()) {
            abort(403, 'Votre adhésion à cette organisation n\'est pas active.');
        }

        return $next($request);
    }
}
