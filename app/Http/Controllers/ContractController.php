<?php

namespace App\Http\Controllers;

use App\Actions\Appointments\GenerateAppointmentsFromContract;
use App\Actions\Contracts\CancelContract;
use App\Actions\Contracts\CreateContract;
use App\Actions\Contracts\EndContract;
use App\Actions\Contracts\PauseContract;
use App\Actions\Contracts\ResumeContract;
use App\Actions\Contracts\UpdateContract;
use App\Exceptions\Contracts\InvalidContractTransitionException;
use App\Http\Requests\Contracts\StoreContractRequest;
use App\Http\Requests\Contracts\UpdateContractRequest;
use App\Models\Contract;
use App\Models\Customer;
use App\Models\Service;
use Carbon\CarbonImmutable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class ContractController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Contract::class);

        $status = $request->string('status')->toString() ?: 'all';
        $customerId = $request->input('customer_id');
        $serviceId = $request->input('service_id');
        $frequency = $request->string('frequency')->toString();

        $contracts = Contract::query()
            ->with(['customer:id,name', 'service:id,name', 'activeSchedule'])
            ->when($status !== 'all', fn ($query) => $query->where('status', $status))
            ->when(is_numeric($customerId), fn ($query) => $query->where('customer_id', $customerId))
            ->when(is_numeric($serviceId), fn ($query) => $query->where('service_id', $serviceId))
            ->when($frequency !== '', fn ($query) => $query->whereHas(
                'activeSchedule',
                fn ($scheduleQuery) => $scheduleQuery->where('frequency', $frequency),
            ))
            ->orderByDesc('created_at')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (Contract $contract) => [
                ...$contract->toArray(),
                'can' => [
                    'update' => $request->user()->can('update', $contract),
                    'updateStatus' => $request->user()->can('updateStatus', $contract),
                ],
            ]);

        return Inertia::render('contracts/index', [
            'contracts' => $contracts,
            'customers' => Customer::query()->orderBy('name')->get(['id', 'name']),
            'services' => Service::query()->orderBy('name')->get(['id', 'name']),
            'filters' => [
                'status' => $status,
                'customer_id' => $customerId,
                'service_id' => $serviceId,
                'frequency' => $frequency,
            ],
        ]);
    }

    public function create(Request $request): Response
    {
        Gate::authorize('create', Contract::class);

        return Inertia::render('contracts/create', [
            'customers' => Customer::query()->active()->orderBy('name')->get(['id', 'name']),
            'services' => Service::query()->where('is_active', true)->orderBy('name')->get([
                'id', 'name', 'default_price', 'default_tax_rate', 'currency', 'estimated_duration_minutes',
            ]),
            'defaultCurrency' => $request->user()->activeOrganization()?->currency,
        ]);
    }

    public function store(StoreContractRequest $request, CreateContract $action): RedirectResponse
    {
        $action->handle($request->user(), $request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Contract created.']);

        return to_route('contracts.index');
    }

    /**
     * $contract est résolu manuellement (pas de liaison implicite de route), même convention que
     * CustomerController::edit()/ServiceController::edit().
     */
    public function edit(Request $request, int $contract): Response
    {
        $contract = Contract::with(['customer:id,name', 'service:id,name', 'activeSchedule'])->findOrFail($contract);

        Gate::authorize('update', $contract);

        return Inertia::render('contracts/edit', [
            'contract' => [
                ...$contract->toArray(),
                'can' => [
                    'update' => $request->user()->can('update', $contract),
                    'updateStatus' => $request->user()->can('updateStatus', $contract),
                ],
            ],
        ]);
    }

    public function update(UpdateContractRequest $request, int $contract, UpdateContract $action): RedirectResponse
    {
        $contract = Contract::findOrFail($contract);

        Gate::authorize('update', $contract);

        $action->handle($contract, $request->validated(), $request->user());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Contract updated.']);

        return to_route('contracts.index');
    }

    public function pause(Request $request, int $contract, PauseContract $action): RedirectResponse
    {
        return $this->transition($request, $contract, $action, 'Contract paused.');
    }

    public function resume(Request $request, int $contract, ResumeContract $action): RedirectResponse
    {
        return $this->transition($request, $contract, $action, 'Contract resumed.');
    }

    public function end(Request $request, int $contract, EndContract $action): RedirectResponse
    {
        return $this->transition($request, $contract, $action, 'Contract ended.');
    }

    public function cancel(Request $request, int $contract, CancelContract $action): RedirectResponse
    {
        return $this->transition($request, $contract, $action, 'Contract cancelled.');
    }

    /**
     * @param  PauseContract|ResumeContract|EndContract|CancelContract  $action
     */
    private function transition(Request $request, int $contract, $action, string $successMessage): RedirectResponse
    {
        $contract = Contract::findOrFail($contract);

        Gate::authorize('updateStatus', $contract);

        try {
            $action->handle($contract, $request->user());
        } catch (InvalidContractTransitionException $exception) {
            Inertia::flash('toast', ['type' => 'error', 'message' => $exception->getMessage()]);

            return back();
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => $successMessage]);

        return back();
    }

    /**
     * Phase 7 : génère les interventions d'un contrat depuis sa règle de récurrence active, sur
     * une fenêtre bornée à 60 jours (aucune génération d'un horizon illimité). Idempotent —
     * relancer ne crée jamais de doublon (`GenerateAppointmentsFromContract`).
     */
    public function generateAppointments(int $contract, GenerateAppointmentsFromContract $action): RedirectResponse
    {
        $contract = Contract::findOrFail($contract);

        Gate::authorize('update', $contract);

        $created = $action->handle($contract, CarbonImmutable::now()->startOfDay(), CarbonImmutable::now()->addDays(60));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => $created->isEmpty()
                ? 'Aucune nouvelle intervention à générer pour le moment.'
                : "{$created->count()} intervention(s) générée(s).",
        ]);

        return back();
    }
}
