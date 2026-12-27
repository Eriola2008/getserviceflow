<?php

namespace App\Http\Controllers;

use App\Actions\Appointments\ApprovePriceAdjustment;
use App\Actions\Appointments\AssignMemberToAppointment;
use App\Actions\Appointments\CancelAppointment;
use App\Actions\Appointments\CompleteAppointment;
use App\Actions\Appointments\ConfirmAppointment;
use App\Actions\Appointments\CreateAppointment;
use App\Actions\Appointments\DeclinePriceAdjustment;
use App\Actions\Appointments\MarkAppointmentNoShow;
use App\Actions\Appointments\ProposePriceAdjustment;
use App\Actions\Appointments\RequestAppointmentCorrection;
use App\Actions\Appointments\RescheduleAppointment;
use App\Actions\Appointments\StartAppointment;
use App\Actions\Appointments\UnassignMemberFromAppointment;
use App\Actions\Appointments\UpdateAppointment;
use App\Actions\Appointments\ValidateAppointment;
use App\Enums\AppointmentStatus;
use App\Exceptions\Appointments\AppointmentConflictException;
use App\Exceptions\Appointments\InvalidAppointmentTransitionException;
use App\Exceptions\Appointments\PendingPriceAdjustmentException;
use App\Exceptions\Appointments\RequiredAppointmentPhotoMissingException;
use App\Exceptions\Subscriptions\AppointmentLimitExceededException;
use App\Http\Requests\Appointments\AssignAppointmentRequest;
use App\Http\Requests\Appointments\RescheduleAppointmentRequest;
use App\Http\Requests\Appointments\StoreAppointmentRequest;
use App\Http\Requests\Appointments\UpdateAppointmentRequest;
use App\Models\Appointment;
use App\Models\AppointmentAssignment;
use App\Models\AppointmentInternalMessage;
use App\Models\AppointmentMessage;
use App\Models\AppointmentPhoto;
use App\Models\AppointmentReport;
use App\Models\AppointmentRequest;
use App\Models\Contract;
use App\Models\Customer;
use App\Models\OrganizationMember;
use App\Models\Service;
use App\Notifications\JobMessageRepliedNotification;
use App\Support\JobJourneyStep;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class AppointmentController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Appointment::class);

        $status = $request->string('status')->toString() ?: 'all';
        $customerId = $request->input('customer_id');
        $serviceId = $request->input('service_id');
        $memberId = $request->input('organization_member_id');
        $dateFrom = $request->string('date_from')->toString();
        $dateTo = $request->string('date_to')->toString();
        $withoutReport = $request->boolean('without_report');
        $user = $request->user();
        $isEmployeeOnly = ! in_array($user->roleInActiveOrganization()?->value, ['owner', 'manager'], true);
        // Audit priorité pré-Phase 10 : "aujourd'hui"/les bornes de date d'un filtre doivent
        // correspondre au calendrier LOCAL de l'organisation, jamais à celui du serveur — sans
        // quoi une organisation à Lagos verrait sa journée basculer avec plusieurs heures
        // d'avance/de retard par rapport à son horloge réelle. `->utc()` avant la comparaison SQL
        // pour la même raison vérifiée empiriquement que dans CreateAppointment.php.
        $organizationTimezone = $user->activeOrganization()?->timezone ?? 'UTC';

        $appointments = Appointment::query()
            ->with([
                'customer:id,name,address,phone', 'service:id,name', 'assignedMembers.user:id,name',
                // Flux de paiement complet (2026-12-27) : vocabulaire unifié `JobJourneyStep`,
                // additif à côté du statut existant — voir `JobJourneyStep::forAppointment()`.
                'appointmentRequest.invoice.paymentProofs', 'invoices.paymentProofs',
            ])
            ->when($isEmployeeOnly, function ($query) use ($user) {
                $memberId = OrganizationMember::query()
                    ->where('organization_id', $user->activeOrganization()?->id)
                    ->where('user_id', $user->id)
                    ->value('id');

                $query->whereHas('assignments', fn ($assignmentQuery) => $assignmentQuery->where('organization_member_id', $memberId));
            })
            ->when($status !== 'all', fn ($query) => $query->where('status', $status))
            ->when(is_numeric($customerId), fn ($query) => $query->where('customer_id', $customerId))
            ->when(is_numeric($serviceId), fn ($query) => $query->where('service_id', $serviceId))
            ->when(is_numeric($memberId) && ! $isEmployeeOnly, fn ($query) => $query->whereHas(
                'assignments',
                fn ($assignmentQuery) => $assignmentQuery->where('organization_member_id', $memberId),
            ))
            ->when($dateFrom !== '', fn ($query) => $query->where('scheduled_start_at', '>=', Carbon::parse($dateFrom, $organizationTimezone)->startOfDay()->utc()))
            ->when($dateTo !== '', fn ($query) => $query->where('scheduled_start_at', '<=', Carbon::parse($dateTo, $organizationTimezone)->endOfDay()->utc()))
            // Dashboard propriétaire (mission de finalisation, carte KPI « Missions à valider ») :
            // ce filtre repère les missions réellement terminées (`completed`, donc déjà validées
            // — distinct du statut `awaiting_validation` introduit au Lot 1, qui a son propre
            // filtre `status=awaiting_validation`) pour lesquelles aucun rapport n'a encore été
            // soumis.
            ->when($withoutReport, fn ($query) => $query->where('status', AppointmentStatus::Completed)->doesntHave('reports'))
            ->orderBy('scheduled_start_at')
            ->paginate(20)
            ->withQueryString()
            ->through(fn (Appointment $appointment) => [
                ...$appointment->toArray(),
                'journey_step' => JobJourneyStep::forAppointment($appointment),
                'can' => [
                    // Correctif réel (retour terrain, 2026-12-26) : un employé ne voyait jamais ce
                    // lien (gardé jusqu'ici sur `can.update`, owner/manager uniquement) — il ne
                    // pouvait donc jamais entrer dans sa propre mission pour y ajouter la photo
                    // "Before" exigée par `StartAppointment`, seulement cliquer "Start" depuis
                    // cette liste et recevoir une erreur sans jamais pouvoir la corriger.
                    'view' => $request->user()->can('view', $appointment),
                    'update' => $request->user()->can('update', $appointment),
                    'cancel' => $request->user()->can('cancel', $appointment),
                    'reschedule' => $request->user()->can('reschedule', $appointment),
                    'assign' => $request->user()->can('assign', $appointment),
                    'confirm' => $request->user()->can('updateStatus', [$appointment, AppointmentStatus::Confirmed]),
                    'start' => $request->user()->can('updateStatus', [$appointment, AppointmentStatus::InProgress]),
                    'complete' => $request->user()->can('updateStatus', [$appointment, AppointmentStatus::AwaitingValidation]),
                    'validate' => $request->user()->can('validateCompletion', $appointment),
                    'requestCorrection' => $request->user()->can('requestCorrection', $appointment),
                    'noShow' => $request->user()->can('updateStatus', [$appointment, AppointmentStatus::NoShow]),
                ],
            ]);

        return Inertia::render('appointments/index', [
            'appointments' => $appointments,
            'customers' => Customer::query()->orderBy('name')->get(['id', 'name']),
            'services' => Service::query()->orderBy('name')->get(['id', 'name']),
            'members' => OrganizationMember::query()
                ->where('organization_id', $request->user()->activeOrganization()?->id)
                ->where('status', 'active')
                ->with('user:id,name')
                ->get(['id', 'user_id']),
            'filters' => [
                'status' => $status,
                'customer_id' => $customerId,
                'service_id' => $serviceId,
                'organization_member_id' => $memberId,
                'date_from' => $dateFrom,
                'date_to' => $dateTo,
            ],
            'can' => [
                'create' => $request->user()->can('create', Appointment::class),
            ],
            'pendingRequestsCount' => $request->user()->can('create', Appointment::class)
                ? AppointmentRequest::where('status', 'pending')->count()
                : 0,
            // Lot 1 (validation finale isolée) : visible seulement à qui peut réellement valider
            // (même garde que `pendingRequestsCount` ci-dessus — owner/manager uniquement).
            'awaitingValidationCount' => $request->user()->can('create', Appointment::class)
                ? Appointment::where('status', AppointmentStatus::AwaitingValidation)->count()
                : 0,
        ]);
    }

    /**
     * 07_UI_UX_SPECIFICATIONS.md §9.3 : vue calendrier jour/semaine/mois, distincte de `index()`
     * (liste paginée) — ici la période affichée fait foi, jamais une page. La grille mensuelle est
     * complétée jusqu'à des semaines entières (lundi-dimanche) pour un rendu de calendrier correct.
     */
    public function calendar(Request $request): Response
    {
        Gate::authorize('viewAny', Appointment::class);

        $view = in_array($request->string('view')->toString(), ['day', 'week', 'month'], true)
            ? $request->string('view')->toString()
            : 'month';
        // Audit priorité pré-Phase 10 : "aujourd'hui" et les bornes jour/semaine/mois sont
        // calculées dans le calendrier LOCAL de l'organisation, jamais celui du serveur — sinon
        // la grille mensuelle pourrait afficher le mauvais mois/jour selon l'heure UTC au moment
        // de la requête. `$anchor`/`$rangeStart`/`$rangeEnd` restent dans ce fuseau jusqu'à la
        // requête SQL (`->copy()->utc()` seulement à ce point précis) : `toDateString()` doit
        // rendre la date locale de l'organisation, jamais sa conversion UTC.
        $organizationTimezone = $request->user()->activeOrganization()?->timezone ?? 'UTC';
        $anchor = $request->string('date')->toString() !== ''
            ? Carbon::parse($request->string('date')->toString(), $organizationTimezone)
            : Carbon::now($organizationTimezone);

        [$rangeStart, $rangeEnd] = match ($view) {
            'day' => [$anchor->copy()->startOfDay(), $anchor->copy()->endOfDay()],
            'week' => [$anchor->copy()->startOfWeek(Carbon::MONDAY), $anchor->copy()->endOfWeek(Carbon::SUNDAY)],
            'month' => [
                $anchor->copy()->startOfMonth()->startOfWeek(Carbon::MONDAY),
                $anchor->copy()->endOfMonth()->endOfWeek(Carbon::SUNDAY),
            ],
        };

        $status = $request->string('status')->toString() ?: 'all';
        $memberId = $request->input('organization_member_id');
        $user = $request->user();
        $isEmployeeOnly = ! in_array($user->roleInActiveOrganization()?->value, ['owner', 'manager'], true);

        $appointments = Appointment::query()
            ->with(['customer:id,name,address,phone', 'service:id,name', 'assignedMembers.user:id,name'])
            ->when($isEmployeeOnly, function ($query) use ($user) {
                $employeeMemberId = OrganizationMember::query()
                    ->where('organization_id', $user->activeOrganization()?->id)
                    ->where('user_id', $user->id)
                    ->value('id');

                $query->whereHas('assignments', fn ($assignmentQuery) => $assignmentQuery->where('organization_member_id', $employeeMemberId));
            })
            ->when($status !== 'all', fn ($query) => $query->where('status', $status))
            ->when(is_numeric($memberId) && ! $isEmployeeOnly, fn ($query) => $query->whereHas(
                'assignments',
                fn ($assignmentQuery) => $assignmentQuery->where('organization_member_id', $memberId),
            ))
            ->whereBetween('scheduled_start_at', [$rangeStart->copy()->utc(), $rangeEnd->copy()->utc()])
            ->orderBy('scheduled_start_at')
            ->get()
            ->map(fn (Appointment $appointment) => [
                ...$appointment->toArray(),
                'can' => [
                    'update' => $request->user()->can('update', $appointment),
                    'cancel' => $request->user()->can('cancel', $appointment),
                    'reschedule' => $request->user()->can('reschedule', $appointment),
                    'assign' => $request->user()->can('assign', $appointment),
                    'confirm' => $request->user()->can('updateStatus', [$appointment, AppointmentStatus::Confirmed]),
                    'start' => $request->user()->can('updateStatus', [$appointment, AppointmentStatus::InProgress]),
                    'complete' => $request->user()->can('updateStatus', [$appointment, AppointmentStatus::AwaitingValidation]),
                    'validate' => $request->user()->can('validateCompletion', $appointment),
                    'requestCorrection' => $request->user()->can('requestCorrection', $appointment),
                    'noShow' => $request->user()->can('updateStatus', [$appointment, AppointmentStatus::NoShow]),
                ],
            ]);

        return Inertia::render('appointments/calendar', [
            'appointments' => $appointments,
            'range' => [
                'view' => $view,
                'date' => $anchor->toDateString(),
                'start' => $rangeStart->toDateString(),
                'end' => $rangeEnd->toDateString(),
            ],
            'members' => OrganizationMember::query()
                ->where('organization_id', $request->user()->activeOrganization()?->id)
                ->where('status', 'active')
                ->with('user:id,name')
                ->get(['id', 'user_id']),
            'filters' => [
                'status' => $status,
                'organization_member_id' => $memberId,
            ],
            'can' => [
                'create' => $request->user()->can('create', Appointment::class),
            ],
        ]);
    }

    public function create(Request $request): Response
    {
        Gate::authorize('create', Appointment::class);

        return Inertia::render('appointments/create', [
            'customers' => Customer::query()->active()->orderBy('name')->get(['id', 'name', 'address']),
            'services' => Service::query()->where('is_active', true)->orderBy('name')->get([
                'id', 'name', 'default_price', 'default_tax_rate', 'currency', 'estimated_duration_minutes',
            ]),
            'members' => OrganizationMember::query()
                ->where('organization_id', $request->user()->activeOrganization()?->id)
                ->where('status', 'active')
                ->with('user:id,name')
                ->get(['id', 'user_id']),
            'contracts' => Contract::query()
                ->where('status', 'active')
                ->with(['customer:id,name,address,phone', 'service:id,name'])
                ->get(['id', 'customer_id', 'service_id', 'title']),
        ]);
    }

    public function store(StoreAppointmentRequest $request, CreateAppointment $action): RedirectResponse
    {
        try {
            $action->handle($request->user(), $request->validated());
        } catch (AppointmentConflictException|AppointmentLimitExceededException $exception) {
            Inertia::flash('toast', ['type' => 'error', 'message' => $exception->getMessage()]);

            return back()->withInput();
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Job created.']);

        return to_route('appointments.index');
    }

    public function edit(int $appointment): Response
    {
        $appointment = Appointment::with([
            'customer:id,name,address,phone',
            'service:id,name',
            'contract:id,title',
            'assignedMembers.user:id,name',
            'statusHistory.changedBy:id,name',
            'photos.uploadedBy:id,name',
            'reports.checklist:id,name',
            'reports.submittedBy:id,name',
            'reports.photos',
            'priceAdjustedBy.user:id,name',
            'internalMessages.author:id,name',
        ])->findOrFail($appointment);

        Gate::authorize('view', $appointment);

        $user = request()->user();
        $canManageClientMessages = $user->can('manageClientMessages', $appointment);

        // Correctif de précision (2026-12-25) : le fil de messages CLIENT n'est jamais chargé du
        // tout pour un employé — jamais seulement masqué côté React, l'employé ne doit même pas
        // recevoir ces données dans le payload Inertia.
        if ($canManageClientMessages) {
            $appointment->load('messages');
        }

        return Inertia::render('appointments/edit', [
            'appointment' => [
                ...$appointment->toArray(),
                // Jamais une colonne stockée (même décision que `Invoice::amountPaid()` etc.) —
                // recalculée à la demande depuis `started_at`/`completed_at` (audit mission de
                // finalisation, Phase C : les horodatages existaient déjà, seul l'affichage manquait).
                'actual_duration_minutes' => $appointment->actualDurationMinutes(),
                'price_adjusted_by' => $appointment->priceAdjustedBy?->user
                    ? ['id' => $appointment->priceAdjustedBy->user->id, 'name' => $appointment->priceAdjustedBy->user->name]
                    : null,
                'photos' => $appointment->photos->map(fn (AppointmentPhoto $photo) => [
                    'id' => $photo->id,
                    'original_filename' => $photo->original_filename,
                    'size_bytes' => $photo->size_bytes,
                    'created_at' => $photo->created_at,
                    'photo_type' => $photo->photo_type,
                    'uploaded_by' => $photo->uploadedBy
                        ? ['id' => $photo->uploadedBy->id, 'name' => $photo->uploadedBy->name]
                        : null,
                    'can' => ['delete' => $user->can('delete', $photo)],
                ]),
                'messages' => $canManageClientMessages
                    ? $appointment->messages->map(fn (AppointmentMessage $message) => [
                        'id' => $message->id,
                        'author_type' => $message->author_type,
                        'author_name' => $message->author_name,
                        'body' => $message->body,
                        'created_at' => $message->created_at,
                    ])
                    : [],
                'internal_messages' => $appointment->internalMessages->map(fn (AppointmentInternalMessage $message) => [
                    'id' => $message->id,
                    'author_name' => $message->author_name,
                    'is_mine' => $message->author_user_id === $user->id,
                    'body' => $message->body,
                    'has_voice_note' => $message->hasVoiceNote(),
                    'voice_duration_seconds' => $message->voice_duration_seconds,
                    'voice_url' => $message->hasVoiceNote()
                        ? route('appointments.internal-messages.voice', [$appointment->id, $message->id])
                        : null,
                    'created_at' => $message->created_at,
                ]),
                'reports' => $appointment->reports->map(fn (AppointmentReport $report) => [
                    'id' => $report->id,
                    'notes' => $report->notes,
                    'checklist_snapshot' => $report->checklist_snapshot,
                    'checklist_answers' => $report->checklist_answers,
                    'corrects_report_id' => $report->corrects_report_id,
                    'submitted_at' => $report->submitted_at,
                    'checklist' => $report->checklist,
                    'submitted_by' => $report->submittedBy,
                    'photos' => $report->photos->map(fn (AppointmentPhoto $photo) => [
                        'id' => $photo->id,
                        'original_filename' => $photo->original_filename,
                    ]),
                ]),
                'can' => [
                    // Toujours vrai ici : `Gate::authorize('view', $appointment)` a déjà réussi
                    // plus haut pour qu'on atteigne ce point — présent uniquement pour que le
                    // type partagé `Appointment.can` (index + edit) reste cohérent côté frontend.
                    'view' => true,
                    'update' => $user->can('update', $appointment),
                    'cancel' => $user->can('cancel', $appointment),
                    'reschedule' => $user->can('reschedule', $appointment),
                    'assign' => $user->can('assign', $appointment),
                    'confirm' => $user->can('updateStatus', [$appointment, AppointmentStatus::Confirmed]),
                    'start' => $user->can('updateStatus', [$appointment, AppointmentStatus::InProgress]),
                    'complete' => $user->can('updateStatus', [$appointment, AppointmentStatus::AwaitingValidation]),
                    'validate' => $user->can('validateCompletion', $appointment),
                    'requestCorrection' => $user->can('requestCorrection', $appointment),
                    'noShow' => $user->can('updateStatus', [$appointment, AppointmentStatus::NoShow]),
                    'managePhotos' => $user->can('create', [AppointmentPhoto::class, $appointment]),
                    'submitReport' => $user->can('create', [AppointmentReport::class, $appointment]),
                    'proposePriceAdjustment' => $user->can('proposePriceAdjustment', $appointment),
                    'reviewPriceAdjustment' => $user->can('reviewPriceAdjustment', $appointment),
                    'postInternalMessage' => $user->can('create', [AppointmentInternalMessage::class, $appointment]),
                    'manageClientMessages' => $canManageClientMessages,
                ],
            ],
            'members' => OrganizationMember::query()
                ->where('organization_id', $appointment->organization_id)
                ->where('status', 'active')
                ->with('user:id,name')
                ->get(['id', 'user_id']),
        ]);
    }

    public function update(UpdateAppointmentRequest $request, int $appointment, UpdateAppointment $action): RedirectResponse
    {
        $appointment = Appointment::findOrFail($appointment);

        Gate::authorize('update', $appointment);

        $action->handle($appointment, $request->validated(), $request->user());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Job updated.']);

        return to_route('appointments.index');
    }

    public function cancel(Request $request, int $appointment, CancelAppointment $action): RedirectResponse
    {
        $appointment = Appointment::findOrFail($appointment);

        Gate::authorize('cancel', $appointment);

        $reason = $request->string('reason')->toString() ?: 'Cancelled with no reason given.';

        try {
            $action->handle($appointment, $request->user(), $reason);
        } catch (InvalidAppointmentTransitionException $exception) {
            Inertia::flash('toast', ['type' => 'error', 'message' => $exception->getMessage()]);

            return back();
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Job cancelled.']);

        return back();
    }

    public function reschedule(RescheduleAppointmentRequest $request, int $appointment, RescheduleAppointment $action): RedirectResponse
    {
        $appointment = Appointment::findOrFail($appointment);

        Gate::authorize('reschedule', $appointment);

        // Même correction que CreateAppointment : la valeur saisie est une heure locale à
        // l'organisation (datetime-local), jamais celle du serveur — `->utc()` est obligatoire
        // avant toute sauvegarde Eloquent (voir CreateAppointment.php pour le détail vérifié).
        $organizationTimezone = $request->user()->activeOrganization()?->timezone ?? 'UTC';

        try {
            $action->handle($appointment, Carbon::parse($request->validated('scheduled_start_at'), $organizationTimezone)->utc(), $request->user(), $request->validated('reason'));
        } catch (InvalidAppointmentTransitionException $exception) {
            Inertia::flash('toast', ['type' => 'error', 'message' => $exception->getMessage()]);

            return back();
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Job rescheduled.']);

        return back();
    }

    public function assign(AssignAppointmentRequest $request, int $appointment, AssignMemberToAppointment $action): RedirectResponse
    {
        $appointment = Appointment::findOrFail($appointment);

        Gate::authorize('assign', $appointment);

        try {
            $action->handle($appointment, (int) $request->validated('organization_member_id'), $request->user());
        } catch (AppointmentConflictException $exception) {
            Inertia::flash('toast', ['type' => 'error', 'message' => $exception->getMessage()]);

            return back();
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Team member assigned.']);

        return back();
    }

    public function unassign(Request $request, int $appointment, int $assignment, UnassignMemberFromAppointment $action): RedirectResponse
    {
        $appointment = Appointment::findOrFail($appointment);

        Gate::authorize('assign', $appointment);

        $assignment = AppointmentAssignment::where('appointment_id', $appointment->id)->findOrFail($assignment);

        $action->handle($appointment, $assignment, $request->user());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Team member removed.']);

        return back();
    }

    /**
     * @param  ConfirmAppointment|StartAppointment|CompleteAppointment|MarkAppointmentNoShow  $action
     */
    private function transition(Request $request, int $appointmentId, AppointmentStatus $target, $action, string $successMessage): RedirectResponse
    {
        $appointment = Appointment::findOrFail($appointmentId);

        Gate::authorize('updateStatus', [$appointment, $target]);

        try {
            $action->handle($appointment, $request->user());
        } catch (RequiredAppointmentPhotoMissingException $exception) {
            return $this->redirectToMissingPhoto($appointment, $exception);
        } catch (InvalidAppointmentTransitionException|PendingPriceAdjustmentException $exception) {
            Inertia::flash('toast', ['type' => 'error', 'message' => $exception->getMessage()]);

            return back();
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => $successMessage]);

        return back();
    }

    /**
     * Correctif réel (retour terrain, 2026-12-26) : avant ce correctif, "Start"/"Complete" sans
     * la photo requise renvoyait seulement un toast d'erreur sur la page d'où venait l'action
     * (souvent la liste des missions) — un employé n'avait alors aucun moyen d'atteindre
     * l'endroit où ajouter la photo. On l'emmène maintenant directement sur la page de la
     * mission, avec `focus=photos` pour que le frontend scrolle jusqu'à la carte "Photos".
     */
    private function redirectToMissingPhoto(Appointment $appointment, RequiredAppointmentPhotoMissingException $exception): RedirectResponse
    {
        Inertia::flash('toast', ['type' => 'error', 'message' => $exception->getMessage()]);

        return redirect()->route('appointments.edit', ['appointment' => $appointment->id, 'focus' => 'photos']);
    }

    public function confirm(Request $request, int $appointment, ConfirmAppointment $action): RedirectResponse
    {
        return $this->transition($request, $appointment, AppointmentStatus::Confirmed, $action, 'Job confirmed.');
    }

    public function start(Request $request, int $appointment, StartAppointment $action): RedirectResponse
    {
        return $this->transition($request, $appointment, AppointmentStatus::InProgress, $action, 'Job started.');
    }

    /**
     * Marque le travail de l'employé comme terminé — passe à `awaiting_validation`, JAMAIS
     * directement `completed` (Lot 1, 2026-12-25) : un owner/manager doit explicitement valider
     * (`validateCompletion()`) avant que le client ne soit notifié.
     */
    public function complete(Request $request, int $appointment, CompleteAppointment $action): RedirectResponse
    {
        $appointmentModel = Appointment::findOrFail($appointment);

        Gate::authorize('updateStatus', [$appointmentModel, AppointmentStatus::AwaitingValidation]);

        $notes = $request->string('notes')->toString() ?: null;

        try {
            $action->handle($appointmentModel, $request->user(), $notes);
        } catch (RequiredAppointmentPhotoMissingException $exception) {
            return $this->redirectToMissingPhoto($appointmentModel, $exception);
        } catch (InvalidAppointmentTransitionException $exception) {
            Inertia::flash('toast', ['type' => 'error', 'message' => $exception->getMessage()]);

            return back();
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Job marked as done — awaiting validation.']);

        return back();
    }

    /**
     * Owner/manager seulement (Policy `updateStatus` générique, cf. `AppointmentPolicy`) :
     * `awaiting_validation` -> `completed`. Déclenche la notification client — jamais avant.
     */
    public function validateCompletion(Request $request, int $appointment, ValidateAppointment $action): RedirectResponse
    {
        $appointmentModel = Appointment::findOrFail($appointment);

        Gate::authorize('validateCompletion', $appointmentModel);

        try {
            $action->handle($appointmentModel, $request->user());
        } catch (InvalidAppointmentTransitionException $exception) {
            Inertia::flash('toast', ['type' => 'error', 'message' => $exception->getMessage()]);

            return back();
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Job validated and completed.']);

        return back();
    }

    /**
     * Owner/manager seulement : renvoie une mission `awaiting_validation` vers `in_progress`,
     * motif obligatoire — l'employé doit la reprendre avant une nouvelle soumission.
     */
    public function requestCorrection(Request $request, int $appointment, RequestAppointmentCorrection $action): RedirectResponse
    {
        $appointmentModel = Appointment::findOrFail($appointment);

        Gate::authorize('requestCorrection', $appointmentModel);

        $validated = $request->validate([
            'reason' => ['required', 'string', 'max:1000'],
        ]);

        try {
            $action->handle($appointmentModel, $request->user(), $validated['reason']);
        } catch (InvalidAppointmentTransitionException $exception) {
            Inertia::flash('toast', ['type' => 'error', 'message' => $exception->getMessage()]);

            return back();
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Sent back to the team for correction.']);

        return back();
    }

    public function noShow(Request $request, int $appointment, MarkAppointmentNoShow $action): RedirectResponse
    {
        return $this->transition($request, $appointment, AppointmentStatus::NoShow, $action, 'No-show recorded.');
    }

    /**
     * AJOUT 2 C (2026-12-25) : l'employé assigné propose un nouveau prix sur place.
     */
    public function proposePriceAdjustment(Request $request, int $appointment, ProposePriceAdjustment $action): RedirectResponse
    {
        $appointmentModel = Appointment::findOrFail($appointment);

        Gate::authorize('proposePriceAdjustment', $appointmentModel);

        $validated = $request->validate([
            'adjusted_price' => ['required', 'numeric', 'min:0', 'max:999999.99'],
            'reason' => ['required', 'string', 'max:1000'],
        ]);

        $action->handle($appointmentModel, $request->user(), $validated['adjusted_price'], $validated['reason']);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'New price sent for review.']);

        return back();
    }

    public function approvePriceAdjustment(Request $request, int $appointment, ApprovePriceAdjustment $action): RedirectResponse
    {
        $appointmentModel = Appointment::findOrFail($appointment);

        Gate::authorize('reviewPriceAdjustment', $appointmentModel);

        $validated = $request->validate([
            'corrected_price' => ['nullable', 'numeric', 'min:0', 'max:999999.99'],
        ]);

        $action->handle($appointmentModel, $request->user(), $validated['corrected_price'] ?? null);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Price adjustment approved.']);

        return back();
    }

    public function declinePriceAdjustment(Request $request, int $appointment, DeclinePriceAdjustment $action): RedirectResponse
    {
        $appointmentModel = Appointment::findOrFail($appointment);

        Gate::authorize('reviewPriceAdjustment', $appointmentModel);

        $validated = $request->validate([
            'reason' => ['required', 'string', 'max:1000'],
        ]);

        $action->handle($appointmentModel, $request->user(), $validated['reason']);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Price adjustment declined.']);

        return back();
    }

    /**
     * Correctif de précision (2026-12-25) : owner/manager répond dans le MÊME fil que le client
     * (`AppointmentMessage`, `author_type = 'owner'`) — jamais l'employé, même assigné (voir
     * `AppointmentPolicy::manageClientMessages()`).
     */
    public function sendMessage(Request $request, int $appointment): RedirectResponse
    {
        $appointmentModel = Appointment::findOrFail($appointment);

        Gate::authorize('manageClientMessages', $appointmentModel);

        $validated = $request->validate([
            'body' => ['required', 'string', 'max:2000'],
        ]);

        $message = AppointmentMessage::create([
            'organization_id' => $appointmentModel->organization_id,
            'appointment_id' => $appointmentModel->id,
            'author_type' => 'owner',
            'author_name' => $request->user()->name,
            'body' => $validated['body'],
        ]);

        $appointmentModel->customer?->notify(new JobMessageRepliedNotification($message));

        return back();
    }
}
