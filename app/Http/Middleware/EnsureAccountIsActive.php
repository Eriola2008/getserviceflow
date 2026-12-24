<?php

namespace App\Http\Middleware;

use App\Models\OrganizationMember;
use App\Models\User;
use App\Support\TenantContext;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Revérifie que l'adhésion de l'utilisateur à l'organisation résolue est toujours active —
 * défense en profondeur (Décision 5) : même si ResolveOrganizationContext a validé ce point
 * au début de la requête, cette seconde vérification protège contre tout changement d'état
 * intervenu entre-temps et contre toute logique future qui résoudrait le contexte autrement.
 *
 * Message explicite distinct pour un membre bloqué par `SyncEmployeeAccessWithPlanLimit`
 * (rétrogradation de formule, demande du porteur du projet 2026-12-24) : un employé qui se fait
 * refuser l'accès doit comprendre POURQUOI (son patron a changé de formule, il doit upgrader)
 * plutôt qu'un message générique indiscernable d'une désactivation manuelle — voir
 * `OrganizationMember::isPlanLimitSuspended()`.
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

        if (! $user) {
            abort(403, 'Invalid account or context.');
        }

        if (! $this->context->hasContext()) {
            $this->abortForUnresolvedContext($user);
        }

        $membership = OrganizationMember::query()
            ->where('user_id', $user->id)
            ->where('organization_id', $this->context->organizationId())
            ->first();

        if (! $membership || ! $membership->isActive()) {
            $this->abortForInactiveMembership($membership);
        }

        return $next($request);
    }

    /**
     * Contexte non résolu (`ResolveOrganizationContext` ne filtre QUE les adhésions actives, donc
     * un membre bloqué par sa formule n'y apparaît jamais) : si l'utilisateur a néanmoins
     * exactement une adhésion connue, même inactive, un message spécifique reste possible.
     * Plusieurs adhésions (ambiguïté réelle) ou aucune -> message générique inchangé.
     */
    private function abortForUnresolvedContext(User $user): never
    {
        $memberships = OrganizationMember::query()->where('user_id', $user->id)->get();

        if ($memberships->count() === 1) {
            $this->abortForInactiveMembership($memberships->first());
        }

        abort(403, 'Invalid account or context.');
    }

    private function abortForInactiveMembership(?OrganizationMember $membership): never
    {
        if ($membership?->isPlanLimitSuspended()) {
            abort(403, 'Your account was deactivated because your organization downgraded its subscription plan below its number of active employees. Ask your organization owner to upgrade the plan to regain access.');
        }

        abort(403, 'Your membership in this organization is not active.');
    }
}
