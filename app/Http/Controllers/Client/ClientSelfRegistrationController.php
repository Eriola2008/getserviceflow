<?php

namespace App\Http\Controllers\Client;

use App\Actions\Customers\SelfRegisterCustomer;
use App\Exceptions\Customers\CustomerJoinRequestEmailTakenException;
use App\Http\Controllers\Controller;
use App\Models\Organization;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

/**
 * Auto-inscription client + choix d'entreprise (demande du porteur du projet, 2026-12-26) : un
 * client crée son propre compte directement sur `/client`, choisit UNE organisation dans
 * l'annuaire public (`organizations()`, consommé par `ClientDashboardController` pour l'état
 * invité), puis envoie sa demande (`store()`). Rien n'est jamais mass-assigné au-delà du strict
 * nécessaire — voir `SelfRegisterCustomer` pour la création réelle.
 */
class ClientSelfRegistrationController extends Controller
{
    /**
     * Annuaire public des entreprises actives ayant au moins un service publié — jamais les
     * coordonnées de paiement, jamais les clients existants, jamais une organisation sans aucun
     * service configuré (une coquille vide n'aide personne à choisir).
     *
     * @return Collection<int, array<string, mixed>>
     */
    public function organizations(Request $request): Collection
    {
        $search = trim((string) $request->query('q', ''));

        return Organization::query()
            ->where('status', 'active')
            ->whereHas('services', fn ($query) => $query->where('is_active', true)->where('visibility', 'all'))
            ->when($search !== '', function ($query) use ($search) {
                // `LOWER(...) LIKE` plutôt que `ilike` : identique sur PostgreSQL (production) et
                // SQLite (suite de tests), même convention que `CustomerController::index()`.
                $needle = '%'.mb_strtolower($search).'%';

                $query->where(function ($query) use ($needle) {
                    $query->whereRaw('LOWER(name) LIKE ?', [$needle])
                        ->orWhereRaw('LOWER(city) LIKE ?', [$needle]);
                });
            })
            ->with(['services' => fn ($query) => $query->where('is_active', true)->where('visibility', 'all')->orderBy('name')])
            ->orderBy('name')
            ->get(['id', 'name', 'city', 'country_code'])
            ->map(fn (Organization $organization) => [
                'id' => $organization->id,
                'name' => $organization->name,
                'city' => $organization->city,
                'country_code' => $organization->country_code,
                'services' => $organization->services->map(fn ($service) => [
                    'name' => $service->name,
                    'icon' => $service->icon,
                ])->all(),
            ]);
    }

    public function store(Request $request, SelfRegisterCustomer $action): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255'],
            'password' => ['required', 'string', Password::default(), 'confirmed'],
            'organization_id' => [
                'required',
                'integer',
                Rule::exists('organizations', 'id')->where(fn ($query) => $query->where('status', 'active')),
            ],
        ]);

        $organization = Organization::findOrFail($validated['organization_id']);

        try {
            $customer = $action->handle($organization, [
                'name' => $validated['name'],
                'email' => $validated['email'],
                'password' => $validated['password'],
            ]);
        } catch (CustomerJoinRequestEmailTakenException $exception) {
            return back()->withErrors(['email' => $exception->getMessage()])->withInput();
        }

        Auth::guard('customer')->login($customer);
        $request->session()->regenerate();

        return redirect()->route('client.dashboard');
    }
}
