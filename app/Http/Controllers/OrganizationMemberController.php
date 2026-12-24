<?php

namespace App\Http\Controllers;

use App\Actions\OrganizationMembers\DeactivateOrganizationMember;
use App\Actions\OrganizationMembers\ReactivateOrganizationMember;
use App\Actions\OrganizationMembers\UpdateOrganizationMemberRole;
use App\Enums\OrganizationRole;
use App\Exceptions\OrganizationMembers\LastActiveOwnerException;
use App\Exceptions\OrganizationMembers\OrganizationNotActiveException;
use App\Exceptions\Subscriptions\EmployeeLimitExceededException;
use App\Http\Requests\Organizations\UpdateMemberRoleRequest;
use App\Models\OrganizationInvitation;
use App\Models\OrganizationMember;
use App\Support\SubscriptionLimits;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class OrganizationMemberController extends Controller
{
    public function index(Request $request, SubscriptionLimits $limits): Response
    {
        Gate::authorize('viewAny', OrganizationMember::class);

        $organization = $request->user()->activeOrganization();

        abort_if($organization === null, 403);

        $members = OrganizationMember::query()
            ->where('organization_id', $organization->id)
            ->with('user:id,name,email')
            ->orderBy('joined_at')
            ->get()
            ->map(fn (OrganizationMember $member) => [
                ...$member->toArray(),
                'can' => [
                    // Vérifié avec `employee` comme cible représentative : le résultat ne dépend
                    // pas de la cible exacte (manager/employee), seulement du rôle de l'acteur et
                    // de la protection "dernier owner actif" (04_SECURITY_AND_PERMISSIONS.md §3).
                    'update_role' => $request->user()->can('updateRole', [$member, OrganizationRole::Employee]),
                    'deactivate' => $request->user()->can('deactivate', $member),
                    'reactivate' => $request->user()->can('reactivate', $member),
                ],
            ]);

        // Pas de scope global sur OrganizationInvitation ici : le Global Scope
        // BelongsToOrganization filtre déjà sur le TenantContext résolu par le middleware `tenant`.
        $invitations = OrganizationInvitation::query()->latest()->get();

        // Jamais de prop `organization` ici : la page lit l'organisation active (nom, rôle) depuis
        // la prop partagée globale (HandleInertiaRequests) — la renvoyer localement l'écraserait
        // silencieusement et casserait la navigation (lien Collaborateurs) sur cette page même.
        return Inertia::render('organization/collaborators', [
            'members' => $members,
            'invitations' => $invitations,
            // Correction explicite (bug de limite d'employés signalé) : limite D'EMPLOYÉS de la
            // formule (2/10/illimité), EXACTEMENT le même calcul (`employeesUsed()`, actifs +
            // invitations en attente) que celui qui bloque réellement une invitation/réactivation
            // — jamais `members.length` ci-dessus, qui inclut aussi les membres suspendus/retirés.
            'employeeLimit' => $organization->subscription?->employeeLimit(),
            'employeesUsed' => $limits->employeesUsed($organization),
        ]);
    }

    public function updateRole(UpdateMemberRoleRequest $request, int $member, UpdateOrganizationMemberRole $action): RedirectResponse
    {
        $member = OrganizationMember::findOrFail($member);
        $newRole = OrganizationRole::from($request->validated('role'));

        Gate::authorize('updateRole', [$member, $newRole]);

        try {
            $action->handle($member, $newRole, $request->user());
        } catch (LastActiveOwnerException $exception) {
            throw ValidationException::withMessages(['role' => $exception->getMessage()]);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Role updated.']);

        return back();
    }

    public function deactivate(Request $request, int $member, DeactivateOrganizationMember $action): RedirectResponse
    {
        $member = OrganizationMember::findOrFail($member);

        Gate::authorize('deactivate', $member);

        try {
            $action->handle($member, $request->user());
        } catch (LastActiveOwnerException $exception) {
            throw ValidationException::withMessages(['status' => $exception->getMessage()]);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Team member deactivated.']);

        return back();
    }

    public function reactivate(Request $request, int $member, ReactivateOrganizationMember $action): RedirectResponse
    {
        $member = OrganizationMember::findOrFail($member);

        Gate::authorize('reactivate', $member);

        try {
            $action->handle($member, $request->user());
        } catch (OrganizationNotActiveException|EmployeeLimitExceededException $exception) {
            throw ValidationException::withMessages(['status' => $exception->getMessage()]);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Team member reactivated.']);

        return back();
    }
}
