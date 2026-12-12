<?php

namespace App\Http\Middleware;

use App\Models\Organization;
use App\Support\TenantContext;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Rejette l'accès si aucun contexte tenant n'a été résolu, ou si l'organisation résolue n'est
 * pas active (suspendue/archivée). Une route protégée par ce middleware est par définition une
 * route tenant-aware : l'absence de contexte y est traitée comme un refus, pas comme un "passage".
 */
class EnsureOrganizationIsActive
{
    public function __construct(private TenantContext $context) {}

    public function handle(Request $request, Closure $next): Response
    {
        if (! $this->context->hasContext()) {
            abort(403, 'Aucune organisation active ou contexte ambigu.');
        }

        if ($this->context->isSystemContext()) {
            return $next($request);
        }

        $organization = Organization::find($this->context->organizationId());

        if (! $organization || ! $organization->isActive()) {
            abort(403, 'Cette organisation n\'est pas active.');
        }

        return $next($request);
    }
}
