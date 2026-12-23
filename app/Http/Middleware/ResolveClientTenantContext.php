<?php

namespace App\Http\Middleware;

use App\Support\TenantContext;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Équivalent de `ResolveOrganizationContext` pour le portail client : un `Customer` connecté via
 * le guard `customer` appartient à exactement UNE organisation (`organization_id` sur sa propre
 * ligne), jamais une adhésion à choisir — donc pas de session ni d'ambiguïté à résoudre, juste la
 * valeur déjà présente sur le compte.
 */
class ResolveClientTenantContext
{
    public function __construct(private TenantContext $context) {}

    public function handle(Request $request, Closure $next): Response
    {
        $customer = $request->user('customer');

        if (! $customer) {
            $this->context->markUnresolved();

            return $next($request);
        }

        $this->context->setOrganization($customer->organization_id);

        return $next($request);
    }
}
