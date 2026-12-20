<?php

namespace App\Http\Middleware;

use App\Models\Organization;
use App\Support\TenantContext;
use Closure;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

/**
 * Mission de finalisation, Partie 2.3/2.4 : au-delà de l'essai (expiré) ou d'un abonnement qui
 * n'est plus réellement actif (`past_due`/`paused`/`canceled`), les opérations de création restent
 * bloquées — jamais la consultation (lecture seule et export restent disponibles, décision
 * explicite de la mission : « ne jamais supprimer les données »). N'affecte donc que les verbes
 * d'écriture (POST/PATCH/PUT/DELETE), jamais GET, et jamais `/billing` lui-même : le propriétaire
 * doit toujours pouvoir s'y rendre pour régulariser son compte.
 */
class EnsureSubscriptionAllowsWrites
{
    public function __construct(private readonly TenantContext $context) {}

    public function handle(Request $request, Closure $next): Response
    {
        if ($request->isMethodSafe()) {
            return $next($request);
        }

        if ($request->routeIs('billing.*')) {
            return $next($request);
        }

        if (! $this->context->hasContext() || $this->context->isSystemContext()) {
            return $next($request);
        }

        $organization = Organization::find($this->context->organizationId());
        $subscription = $organization?->subscription;

        // Aucune ligne `Subscription` (ne devrait plus arriver pour une organisation créée après
        // la mission Paddle, mais reste possible pour des données préexistantes) : permissif,
        // jamais de blocage rétroactif non prévu explicitement.
        if ($subscription === null || $subscription->hasWriteAccess()) {
            return $next($request);
        }

        if ($request->header('X-Inertia')) {
            Inertia::flash('toast', [
                'type' => 'error',
                'message' => 'Your free trial has ended. Choose a plan to unlock your account — your data is safe and has not been deleted.',
            ]);
        }

        return redirect()->route('billing.index');
    }
}
