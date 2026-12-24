<?php

namespace App\Http\Controllers;

use App\Actions\Services\CreateService;
use App\Actions\Services\DeactivateService;
use App\Actions\Services\ReactivateService;
use App\Actions\Services\UpdateService;
use App\Http\Requests\Services\StoreServiceRequest;
use App\Http\Requests\Services\UpdateServiceRequest;
use App\Models\Customer;
use App\Models\Service;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class ServiceController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Service::class);

        $status = $request->string('status')->toString() ?: 'active';
        $search = $request->string('search')->toString();
        $priceMin = $request->input('price_min');
        $priceMax = $request->input('price_max');

        $services = Service::query()
            ->when($status !== 'all', fn ($query) => $query->where('is_active', $status === 'active'))
            ->when($search !== '', function ($query) use ($search) {
                $needle = '%'.mb_strtolower($search).'%';

                $query->whereRaw('LOWER(name) LIKE ?', [$needle]);
            })
            ->when(is_numeric($priceMin), fn ($query) => $query->where('default_price', '>=', $priceMin))
            ->when(is_numeric($priceMax), fn ($query) => $query->where('default_price', '<=', $priceMax))
            ->orderBy('name')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (Service $service) => [
                ...$service->toArray(),
                'can' => [
                    'update' => $request->user()->can('update', $service),
                    'deactivate' => $request->user()->can('deactivate', $service),
                    'reactivate' => $request->user()->can('reactivate', $service),
                ],
            ]);

        return Inertia::render('services/index', [
            'services' => $services,
            'filters' => [
                'status' => $status,
                'search' => $search,
                'price_min' => $priceMin,
                'price_max' => $priceMax,
            ],
            'can' => [
                'create' => $request->user()->can('create', Service::class),
            ],
        ]);
    }

    public function create(Request $request): Response
    {
        Gate::authorize('create', Service::class);

        return Inertia::render('services/create', [
            'defaultCurrency' => $request->user()->activeOrganization()?->currency,
            'customers' => Customer::query()->active()->orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function store(StoreServiceRequest $request, CreateService $action): RedirectResponse
    {
        $action->handle($request->user(), $request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Service created.']);

        return to_route('services.index');
    }

    /**
     * $service est résolu manuellement (pas de liaison implicite de route) : garantit que la
     * résolution s'exécute après que le middleware `tenant` ait fixé le TenantContext — même
     * convention que CustomerController::edit().
     */
    public function edit(int $service): Response
    {
        $service = Service::findOrFail($service);

        Gate::authorize('update', $service);

        return Inertia::render('services/edit', [
            'service' => [
                ...$service->toArray(),
                'customer_ids' => $service->customers()->pluck('customers.id'),
            ],
            'customers' => Customer::query()->active()->orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function update(UpdateServiceRequest $request, int $service, UpdateService $action): RedirectResponse
    {
        $service = Service::findOrFail($service);

        Gate::authorize('update', $service);

        $action->handle($service, $request->validated(), $request->user());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Service updated.']);

        return to_route('services.index');
    }

    public function deactivate(Request $request, int $service, DeactivateService $action): RedirectResponse
    {
        $service = Service::findOrFail($service);

        Gate::authorize('deactivate', $service);

        $action->handle($service, $request->user());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Service deactivated.']);

        return back();
    }

    public function reactivate(Request $request, int $service, ReactivateService $action): RedirectResponse
    {
        $service = Service::findOrFail($service);

        Gate::authorize('reactivate', $service);

        $action->handle($service, $request->user());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Service reactivated.']);

        return back();
    }
}
