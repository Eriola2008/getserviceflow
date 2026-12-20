<?php

namespace App\Http\Controllers;

use App\Actions\OrganizationInvitations\CreateOrganizationInvitation;
use App\Actions\OrganizationInvitations\ResendOrganizationInvitation;
use App\Actions\OrganizationInvitations\RevokeOrganizationInvitation;
use App\Enums\OrganizationRole;
use App\Exceptions\OrganizationInvitations\PendingInvitationAlreadyExistsException;
use App\Exceptions\Subscriptions\EmployeeLimitExceededException;
use App\Http\Requests\OrganizationInvitations\StoreOrganizationInvitationRequest;
use App\Models\OrganizationInvitation;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class OrganizationInvitationController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', OrganizationInvitation::class);

        return Inertia::render('organization/invitations/index', [
            'invitations' => OrganizationInvitation::query()->latest()->get(),
        ]);
    }

    public function store(StoreOrganizationInvitationRequest $request, CreateOrganizationInvitation $action): RedirectResponse
    {
        try {
            $action->handle(
                $request->user()->activeOrganization(),
                $request->user(),
                $request->validated('email'),
                OrganizationRole::from($request->validated('role')),
            );
        } catch (PendingInvitationAlreadyExistsException|EmployeeLimitExceededException $exception) {
            throw ValidationException::withMessages(['email' => $exception->getMessage()]);
        }

        return back();
    }

    /**
     * $invitation est résolu manuellement (pas de liaison implicite de route) : garantit que la
     * requête s'exécute après que le middleware `tenant` ait résolu le contexte, pour que le
     * Global Scope de BelongsToOrganization filtre correctement.
     */
    public function resend(Request $request, int $invitation, ResendOrganizationInvitation $action): RedirectResponse
    {
        $invitation = OrganizationInvitation::findOrFail($invitation);

        Gate::authorize('resend', $invitation);

        $action->handle($invitation, $request->user());

        return back();
    }

    public function destroy(Request $request, int $invitation, RevokeOrganizationInvitation $action): RedirectResponse
    {
        $invitation = OrganizationInvitation::findOrFail($invitation);

        Gate::authorize('revoke', $invitation);

        $action->handle($invitation, $request->user());

        return back();
    }
}
