<?php

namespace App\Http\Controllers;

use App\Actions\Checklists\CreateChecklist;
use App\Actions\Checklists\DeactivateChecklist;
use App\Actions\Checklists\ReactivateChecklist;
use App\Actions\Checklists\UpdateChecklist;
use App\Http\Requests\Checklists\StoreChecklistRequest;
use App\Http\Requests\Checklists\UpdateChecklistRequest;
use App\Models\Checklist;
use App\Models\Service;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class ChecklistController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Checklist::class);

        $status = $request->string('status')->toString() ?: 'active';

        $checklists = Checklist::query()
            ->with(['service:id,name'])
            ->withCount('items')
            ->when($status !== 'all', fn ($query) => $query->where('is_active', $status === 'active'))
            ->orderBy('name')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (Checklist $checklist) => [
                ...$checklist->toArray(),
                'can' => [
                    'update' => $request->user()->can('update', $checklist),
                    'deactivate' => $request->user()->can('deactivate', $checklist),
                    'reactivate' => $request->user()->can('reactivate', $checklist),
                ],
            ]);

        return Inertia::render('checklists/index', [
            'checklists' => $checklists,
            'filters' => ['status' => $status],
            'can' => [
                'create' => $request->user()->can('create', Checklist::class),
            ],
        ]);
    }

    public function create(): Response
    {
        Gate::authorize('create', Checklist::class);

        return Inertia::render('checklists/create', [
            'services' => Service::query()->where('is_active', true)->orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function store(StoreChecklistRequest $request, CreateChecklist $action): RedirectResponse
    {
        $action->handle($request->user(), $request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Checklist created.']);

        return to_route('checklists.index');
    }

    /**
     * $checklist résolu manuellement (pas de liaison implicite de route) — même convention que
     * ServiceController::edit().
     */
    public function edit(int $checklist): Response
    {
        $checklist = Checklist::with('items')->findOrFail($checklist);

        Gate::authorize('update', $checklist);

        return Inertia::render('checklists/edit', [
            'checklist' => [
                ...$checklist->toArray(),
                'can' => [
                    'update' => request()->user()->can('update', $checklist),
                    'deactivate' => request()->user()->can('deactivate', $checklist),
                    'reactivate' => request()->user()->can('reactivate', $checklist),
                ],
            ],
            'services' => Service::query()->where('is_active', true)->orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function update(UpdateChecklistRequest $request, int $checklist, UpdateChecklist $action): RedirectResponse
    {
        $checklist = Checklist::findOrFail($checklist);

        Gate::authorize('update', $checklist);

        $action->handle($checklist, $request->validated(), $request->user());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Checklist updated.']);

        return to_route('checklists.index');
    }

    public function deactivate(Request $request, int $checklist, DeactivateChecklist $action): RedirectResponse
    {
        $checklist = Checklist::findOrFail($checklist);

        Gate::authorize('deactivate', $checklist);

        $action->handle($checklist, $request->user());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Checklist deactivated.']);

        return back();
    }

    public function reactivate(Request $request, int $checklist, ReactivateChecklist $action): RedirectResponse
    {
        $checklist = Checklist::findOrFail($checklist);

        Gate::authorize('reactivate', $checklist);

        $action->handle($checklist, $request->user());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Checklist reactivated.']);

        return back();
    }
}
