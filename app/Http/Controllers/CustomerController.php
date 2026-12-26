<?php

namespace App\Http\Controllers;

use App\Actions\Customers\ArchiveCustomer;
use App\Actions\Customers\CreateCustomer;
use App\Actions\Customers\RestoreCustomer;
use App\Actions\Customers\SendCustomerInvitation;
use App\Actions\Customers\UpdateCustomer;
use App\Enums\CustomerJoinStatus;
use App\Exceptions\Customers\CustomerEmailAlreadyActiveException;
use App\Exceptions\Customers\DuplicateCustomerDetectedException;
use App\Http\Requests\Customers\StoreCustomerRequest;
use App\Http\Requests\Customers\UpdateCustomerRequest;
use App\Models\Customer;
use App\Notifications\ClientJoinRequestAcceptedNotification;
use App\Notifications\ClientJoinRequestDeclinedNotification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class CustomerController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Customer::class);

        $status = $request->string('status')->toString() ?: 'active';
        $search = $request->string('search')->toString();

        $customers = Customer::query()
            ->when($status !== 'all', fn ($query) => $query->where('status', $status))
            ->when($search !== '', function ($query) use ($search) {
                // `LOWER(...) LIKE` plutôt que `ilike` : se comporte identiquement sur PostgreSQL
                // (production) et SQLite (suite de tests par défaut, `ilike` n'y existe pas).
                $needle = '%'.mb_strtolower($search).'%';

                $query->where(function ($query) use ($needle) {
                    $query->whereRaw('LOWER(name) LIKE ?', [$needle])
                        ->orWhereRaw('LOWER(email) LIKE ?', [$needle])
                        ->orWhereRaw('LOWER(phone) LIKE ?', [$needle])
                        ->orWhereRaw('LOWER(customer_number) LIKE ?', [$needle]);
                });
            })
            ->orderByDesc('created_at')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (Customer $customer) => [
                ...$customer->toArray(),
                'can' => [
                    'update' => $request->user()->can('update', $customer),
                    'archive' => $request->user()->can('archive', $customer),
                    'restore' => $request->user()->can('restore', $customer),
                ],
            ]);

        return Inertia::render('customers/index', [
            'customers' => $customers,
            'filters' => [
                'status' => $status,
                'search' => $search,
            ],
            // Auto-inscription client + choix d'entreprise (2026-12-26) : toujours présent, quel
            // que soit l'onglet actif/statut filtré — un client qui vient de s'inscrire ne doit
            // jamais se perdre dans la liste "Active" normale avant d'être accepté.
            'pendingJoinRequests' => Customer::query()
                ->where('join_status', CustomerJoinStatus::Pending)
                ->orderBy('join_requested_at')
                ->get(['id', 'name', 'email', 'customer_number', 'join_requested_at']),
        ]);
    }

    public function create(): Response
    {
        Gate::authorize('create', Customer::class);

        return Inertia::render('customers/create');
    }

    public function store(StoreCustomerRequest $request, CreateCustomer $action): RedirectResponse|Response
    {
        $attributes = $request->safe()->except('photo_consent');
        // Consentement photo Avant/Après (retour terrain d'Abiola, Partie 4) : horodaté au
        // moment de la coche, jamais une simple valeur booléenne — permet de savoir QUAND le
        // consentement a été recueilli, pas seulement s'il l'a été.
        $attributes['photo_consent_at'] = $request->boolean('photo_consent') ? now() : null;

        try {
            $action->handle($request->user(), $attributes, $request->boolean('confirm_duplicate'));
        } catch (DuplicateCustomerDetectedException $exception) {
            // Avertissement non bloquant (décision Phase 4 point 6) : on re-rend la même page
            // plutôt qu'une redirection `back()->with(...)`, car ce dernier flash de session
            // n'est jamais partagé en prop Inertia dans ce projet (seul `Inertia::flash()` l'est,
            // via la clé réservée `page.flash`, distincte des props normales) — cette approche
            // reste simple et explicite, sans dépendre de ce mécanisme inutilisé ailleurs.
            return Inertia::render('customers/create', [
                'duplicateWarning' => $this->formatDuplicates($exception),
            ]);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Customer created.']);

        return to_route('customers.index');
    }

    /**
     * $customer est résolu manuellement (pas de liaison implicite de route) : garantit que la
     * résolution s'exécute après que le middleware `tenant` ait fixé le TenantContext — une
     * liaison implicite serait résolue par `SubstituteBindings` (middleware global), qui s'exécute
     * AVANT le middleware `tenant` de ce groupe de routes, et verrait alors toujours un contexte
     * non résolu (Global Scope fail-closed -> 404 systématique). Même convention que
     * OrganizationInvitationController::resend()/destroy().
     */
    public function edit(int $customer): Response
    {
        $customer = Customer::findOrFail($customer);

        Gate::authorize('update', $customer);

        return Inertia::render('customers/edit', [
            'customer' => [
                ...$customer->toArray(),
                'has_portal_access' => $customer->hasPortalAccess(),
                'portal_status' => $customer->portalStatus()->value,
                'can' => [
                    'resend_invitation' => Gate::allows('resendInvitation', $customer),
                ],
            ],
        ]);
    }

    public function update(UpdateCustomerRequest $request, int $customer, UpdateCustomer $action): RedirectResponse|Response
    {
        $customer = Customer::findOrFail($customer);

        Gate::authorize('update', $customer);

        $attributes = $request->safe()->except('photo_consent');
        $attributes['photo_consent_at'] = $request->boolean('photo_consent')
            ? ($customer->photo_consent_at ?? now())
            : null;

        try {
            $action->handle($customer, $attributes, $request->user(), $request->boolean('confirm_duplicate'));
        } catch (DuplicateCustomerDetectedException $exception) {
            return Inertia::render('customers/edit', [
                'customer' => $customer,
                'duplicateWarning' => $this->formatDuplicates($exception),
            ]);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Customer updated.']);

        return to_route('customers.index');
    }

    public function archive(Request $request, int $customer, ArchiveCustomer $action): RedirectResponse
    {
        $customer = Customer::findOrFail($customer);

        Gate::authorize('archive', $customer);

        $action->handle($customer, $request->user());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Customer archived.']);

        return back();
    }

    public function restore(Request $request, int $customer, RestoreCustomer $action): RedirectResponse
    {
        $customer = Customer::findOrFail($customer);

        Gate::authorize('restore', $customer);

        $action->handle($customer, $request->user());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Customer restored.']);

        return back();
    }

    public function resendInvitation(int $customer, SendCustomerInvitation $action): RedirectResponse
    {
        $customer = Customer::findOrFail($customer);

        Gate::authorize('resendInvitation', $customer);

        try {
            $action->handle($customer);
        } catch (CustomerEmailAlreadyActiveException $exception) {
            Inertia::flash('toast', ['type' => 'error', 'message' => $exception->getMessage()]);

            return back();
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Invitation sent.']);

        return back();
    }

    public function acceptJoinRequest(Request $request, int $customer): RedirectResponse
    {
        $customer = Customer::findOrFail($customer);

        Gate::authorize('acceptJoinRequest', $customer);

        abort_unless($customer->join_status === CustomerJoinStatus::Pending, 409);

        // `forceFill()` : `join_status`/`join_responded_at`/`join_responded_by` ne sont jamais
        // mass-assignables (même raisonnement que `password` sur ce modèle) — `update()` les
        // ignorerait silencieusement, un bug réel déjà rencontré une fois sur ce même modèle
        // (voir `SeedChatDemoAccounts`).
        $customer->forceFill([
            'join_status' => CustomerJoinStatus::Accepted,
            'join_responded_at' => now(),
            'join_responded_by' => $request->user()->id,
        ])->save();

        $customer->notify(new ClientJoinRequestAcceptedNotification($customer->organization));

        Inertia::flash('toast', ['type' => 'success', 'message' => "{$customer->name} can now request services."]);

        return back();
    }

    public function declineJoinRequest(Request $request, int $customer): RedirectResponse
    {
        $customer = Customer::findOrFail($customer);

        Gate::authorize('declineJoinRequest', $customer);

        abort_unless($customer->join_status === CustomerJoinStatus::Pending, 409);

        $customer->forceFill([
            'join_status' => CustomerJoinStatus::Declined,
            'join_responded_at' => now(),
            'join_responded_by' => $request->user()->id,
        ])->save();

        $customer->notify(new ClientJoinRequestDeclinedNotification($customer->organization));

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Request declined.']);

        return back();
    }

    /**
     * @return array<string, mixed>
     */
    private function formatDuplicates(DuplicateCustomerDetectedException $exception): array
    {
        return [
            'matches' => $exception->matches->map(fn (Customer $customer) => [
                'id' => $customer->id,
                'customer_number' => $customer->customer_number,
                'name' => $customer->name,
                'email' => $customer->email,
                'phone' => $customer->phone,
            ])->all(),
        ];
    }
}
