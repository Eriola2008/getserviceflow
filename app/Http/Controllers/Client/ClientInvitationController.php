<?php

namespace App\Http\Controllers\Client;

use App\Actions\Customers\ActivateCustomerPortalAccess;
use App\Exceptions\Customers\CustomerEmailAlreadyActiveException;
use App\Exceptions\Customers\InvalidCustomerInvitationException;
use App\Http\Controllers\Controller;
use App\Http\Requests\Client\AcceptCustomerInvitationRequest;
use App\Models\Customer;
use App\Support\TenantContext;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Point d'entrée public du lien d'invitation client (jamais derrière `auth:customer` ni
 * `tenant.client` : la personne qui clique n'a pas encore de session à résoudre) — même
 * principe que `InvitationAcceptanceController` côté invitations d'équipe.
 */
class ClientInvitationController extends Controller
{
    public function show(string $token, TenantContext $tenantContext): Response
    {
        // Lecture seule, hors contexte tenant classique : uniquement pour afficher le prénom du
        // client avant toute action. La validité réelle (expiration, usage unique) est revérifiée
        // par l'Action au moment d'activer.
        $customer = $tenantContext->runAsSystem(
            fn () => Customer::query()->where('invitation_token_hash', hash('sha256', $token))->first()
        );

        $valid = $customer !== null
            && $customer->invitation_expires_at !== null
            && ! $customer->invitation_expires_at->isPast();

        return Inertia::render('client/accept-invitation', [
            'token' => $token,
            'valid' => $valid,
            'customerName' => $customer?->name,
        ]);
    }

    public function accept(AcceptCustomerInvitationRequest $request, string $token, ActivateCustomerPortalAccess $action): RedirectResponse
    {
        try {
            $customer = $action->handle($token, $request->validated('password'));
        } catch (InvalidCustomerInvitationException|CustomerEmailAlreadyActiveException $exception) {
            throw ValidationException::withMessages(['token' => $exception->getMessage()]);
        }

        Auth::guard('customer')->login($customer);

        $request->session()->regenerate();

        return to_route('client.dashboard');
    }
}
