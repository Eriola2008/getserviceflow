<?php

namespace App\Http\Controllers;

use App\Actions\OrganizationInvitations\AcceptOrganizationInvitation;
use App\Exceptions\OrganizationInvitations\AlreadyOrganizationMemberException;
use App\Exceptions\OrganizationInvitations\InvalidInvitationException;
use App\Exceptions\OrganizationInvitations\InvitationEmailMismatchException;
use App\Http\Requests\OrganizationInvitations\AcceptOrganizationInvitationRequest;
use App\Models\OrganizationInvitation;
use App\Support\TenantContext;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Point d'entrée public (jamais derrière le middleware `tenant` : la personne qui accepte n'a pas
 * encore d'appartenance à résoudre). La validité du token est entièrement déléguée à l'Action.
 */
class InvitationAcceptanceController extends Controller
{
    public function show(string $token, TenantContext $tenantContext): Response
    {
        // Lecture seule, hors contexte tenant classique (personne n'a encore d'appartenance) :
        // uniquement pour afficher le nom de l'organisation et le rôle avant toute action. La
        // validité réelle (statut, expiration) est revérifiée par l'Action au moment d'accepter.
        $invitation = $tenantContext->runAsSystem(
            fn () => OrganizationInvitation::query()
                ->where('token_hash', hash('sha256', $token))
                ->with('organization')
                ->first()
        );

        return Inertia::render('auth/accept-invitation', [
            'token' => $token,
            'authenticated' => Auth::check(),
            'authenticatedEmail' => Auth::user()?->email,
            'valid' => $invitation !== null && $invitation->isAcceptable(),
            'organizationName' => $invitation?->organization?->name,
            'role' => $invitation?->role?->label(),
            'invitedEmail' => $invitation?->email,
        ]);
    }

    public function accept(AcceptOrganizationInvitationRequest $request, string $token, AcceptOrganizationInvitation $action): RedirectResponse
    {
        try {
            if ($request->user()) {
                $action->forExistingUser($token, $request->user());
            } else {
                ['user' => $user] = $action->forNewUser($token, $request->validated());
                Auth::login($user);
            }
        } catch (InvalidInvitationException|InvitationEmailMismatchException|AlreadyOrganizationMemberException $exception) {
            throw ValidationException::withMessages(['token' => $exception->getMessage()]);
        }

        return to_route('dashboard');
    }
}
