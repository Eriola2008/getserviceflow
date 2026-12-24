<?php

namespace App\Http\Controllers;

use App\Enums\AppointmentStatus;
use App\Enums\InvitationStatus;
use App\Enums\InvoiceStatus;
use App\Models\ActivityLog;
use App\Models\Appointment;
use App\Models\AppointmentPhoto;
use App\Models\AppointmentReport;
use App\Models\Invoice;
use App\Models\OrganizationInvitation;
use App\Models\OrganizationMember;
use App\Models\Payment;
use App\Support\SubscriptionLimits;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Refonte dashboard propriétaire (mission de finalisation) : n'affiche que des données réellement
 * disponibles aujourd'hui, jamais une valeur fictive. Toutes les bornes "aujourd'hui"/"ce mois" sont
 * calculées dans le fuseau LOCAL de l'organisation (`organizations.timezone`), jamais celui du
 * serveur — même exigence que partout ailleurs dans l'application (`CreateAppointment`,
 * `AppointmentController::index()`).
 */
class DashboardController extends Controller
{
    public function index(Request $request, SubscriptionLimits $limits): Response
    {
        $user = $request->user();
        $organization = $user->activeOrganization();

        // Jamais de prop `organization` ici : la page lit l'organisation active depuis la prop
        // partagée globale (HandleInertiaRequests), seule source — la renvoyer localement
        // l'écraserait silencieusement (même nom de clé) et perdrait `role`/`canManageCollaborators`,
        // cassant la navigation (lien Collaborateurs) sur cette page précisément.
        if ($organization === null) {
            return Inertia::render('dashboard');
        }

        $timezone = $organization->timezone;
        $localNow = Carbon::now($timezone);
        $todayStartUtc = $localNow->copy()->startOfDay()->utc();
        $todayEndUtc = $localNow->copy()->endOfDay()->utc();
        $monthStartUtc = $localNow->copy()->startOfMonth()->utc();
        $monthEndUtc = $localNow->copy()->endOfMonth()->utc();

        // Même Policy que celle qui protège réellement `/organization/collaborators`
        // (`OrganizationMemberPolicy::viewAny()`, owner FULL / manager READ / employee NONE) —
        // réutilisée telle quelle pour que la carte "My employees" (compte, liste, invitations en
        // attente) ne transite jamais dans le payload Inertia d'un rôle qui n'y a pas droit.
        $canViewCollaborators = $user->can('viewAny', OrganizationMember::class);

        $membersCount = $canViewCollaborators
            ? OrganizationMember::query()
                ->where('organization_id', $organization->id)
                ->where('status', 'active')
                ->count()
            : 0;

        $pendingInvitationsCount = $canViewCollaborators
            ? OrganizationInvitation::query()
                ->where('status', InvitationStatus::Pending)
                ->count()
            : 0;

        $canViewInvoices = $user->can('viewAny', Invoice::class);

        $recentActivity = ActivityLog::query()
            ->forOrganization($organization->id)
            // Aucune information financière dans l'espace employé (Abiola, retour terrain) :
            // `invoice.*`/`payment.*` incluent des montants en clair dans leur `description`
            // (ex. RecordPayment) — exclus du fil d'activité pour quiconque n'a pas accès au
            // module Factures, jamais seulement masqués côté React.
            ->when(! $canViewInvoices, fn ($query) => $query->where(
                fn ($sub) => $sub->whereNotIn('subject_type', [Invoice::class, Payment::class]),
            ))
            ->with('user:id,name')
            ->latest()
            ->limit(8)
            ->get();

        $stats = [
            'members_count' => $membersCount,
            'pending_invitations_count' => $pendingInvitationsCount,
        ];

        if ($canViewInvoices) {
            $stats['unpaid_invoices_count'] = Invoice::query()
                ->whereIn('status', [InvoiceStatus::Issued, InvoiceStatus::Sent])
                ->count();

            $stats['revenue_collected_this_month'] = (string) Payment::query()
                ->whereBetween('paid_at', [$monthStartUtc, $monthEndUtc])
                ->sum('amount');
            $stats['currency'] = $organization->currency;
        }

        // Carte de bienvenue : formule effective (essai = niveau Growth) et missions déjà
        // utilisées ce mois — EXACTEMENT le même calcul que `SubscriptionLimits`, jamais un
        // second comptage qui pourrait diverger de ce qui bloque réellement la création.
        $subscription = $organization->subscription;
        $plan = $subscription?->effectivePlan();
        $appointmentsLimit = $subscription?->appointmentsPerMonthLimit();
        $appointmentsUsed = $plan !== null ? $limits->appointmentsThisMonth($organization) : 0;

        // Correction explicite (bug de limite d'employés signalé) : limite D'EMPLOYÉS
        // (`employeeLimit()`, 2/10/illimité), jamais celle D'INTERVENTIONS ci-dessus
        // (`appointmentsPerMonthLimit()`, 30/200/illimité) — un bug précédent affichait la
        // seconde ici sous l'étiquette "employees used". `SubscriptionLimits::employeesUsed()`
        // est le MÊME calcul que celui qui bloque réellement une invitation/réactivation
        // (`assertCanAddEmployee()`), jamais un second comptage. Masqué (`null`) pour quiconque
        // n'a pas accès à la page Équipe (même garde que `$membersCount` ci-dessus) : un simple
        // compteur reste une information d'effectif, pas seulement une liste de noms.
        $employeeLimit = $subscription?->employeeLimit();
        $employeesUsed = $canViewCollaborators ? $limits->employeesUsed($organization) : null;

        $kpis = [
            'today' => Appointment::query()
                ->whereBetween('scheduled_start_at', [$todayStartUtc, $todayEndUtc])
                ->count(),
            'completed_this_month' => Appointment::query()
                ->where('status', AppointmentStatus::Completed)
                ->whereBetween('completed_at', [$monthStartUtc, $monthEndUtc])
                ->count(),
            'in_progress' => Appointment::query()
                ->where('status', AppointmentStatus::InProgress)
                ->count(),
            // Aucun statut "en révision" n'existe (décision déjà documentée, Phase 7 — la
            // complétion est terminale) : plutôt que d'inventer une étape de validation, ce
            // compteur repère les missions réellement terminées mais pour lesquelles aucun
            // rapport n'a encore été soumis — un signal honnête, pas une fausse promesse de
            // workflow (voir le conflit déjà signalé dans le rapport d'audit précédent).
            'to_follow_up' => Appointment::query()
                ->where('status', AppointmentStatus::Completed)
                ->doesntHave('reports')
                ->count(),
        ];

        $todaysAppointments = Appointment::query()
            ->whereBetween('scheduled_start_at', [$todayStartUtc, $todayEndUtc])
            ->with(['customer:id,name,address,phone', 'service:id,name', 'assignedMembers.user:id,name'])
            ->orderBy('scheduled_start_at')
            ->limit(10)
            ->get()
            ->map(fn (Appointment $appointment) => [
                ...$appointment->toArray(),
                'can' => [
                    'update' => $user->can('update', $appointment),
                    'cancel' => $user->can('cancel', $appointment),
                    'reschedule' => $user->can('reschedule', $appointment),
                    'assign' => $user->can('assign', $appointment),
                    'confirm' => $user->can('updateStatus', [$appointment, AppointmentStatus::Confirmed]),
                    'start' => $user->can('updateStatus', [$appointment, AppointmentStatus::InProgress]),
                    'complete' => $user->can('updateStatus', [$appointment, AppointmentStatus::Completed]),
                    'noShow' => $user->can('updateStatus', [$appointment, AppointmentStatus::NoShow]),
                    'managePhotos' => $user->can('create', [AppointmentPhoto::class, $appointment]),
                    'submitReport' => $user->can('create', [AppointmentReport::class, $appointment]),
                ],
            ]);

        $employees = $canViewCollaborators
            ? OrganizationMember::query()
                ->where('organization_id', $organization->id)
                ->where('status', 'active')
                ->with('user:id,name')
                ->withCount(['appointmentAssignments as completed_appointments_count' => function ($query) {
                    $query->whereHas('appointment', fn ($sub) => $sub->where('status', AppointmentStatus::Completed));
                }])
                ->orderByDesc('completed_appointments_count')
                ->limit(6)
                ->get(['id', 'user_id', 'role', 'status'])
            : collect();

        // Graphique 7 jours : missions réellement TERMINÉES par jour civil local, aujourd'hui
        // inclus — jamais une estimation, un seul passage sur les 7 jours (pas de N+1 requêtes).
        $sevenDaysAgoUtc = $localNow->copy()->subDays(6)->startOfDay()->utc();
        $completedLast7Days = Appointment::query()
            ->where('status', AppointmentStatus::Completed)
            ->whereBetween('completed_at', [$sevenDaysAgoUtc, $todayEndUtc])
            ->get(['completed_at'])
            ->groupBy(fn (Appointment $appointment) => $appointment->completed_at->copy()->setTimezone($timezone)->toDateString());

        $weeklyActivity = collect(range(6, 0))->map(function (int $daysAgo) use ($localNow, $completedLast7Days) {
            $day = $localNow->copy()->subDays($daysAgo);
            $key = $day->toDateString();

            return [
                'date' => $key,
                // Libellé affiché en français (finition "produit payant", 2026-12-24) — `.locale('fr')`
                // ici seulement, jamais `config('app.locale')` globalement : ne change que ce
                // libellé, sans aucun effet sur les messages de validation/le reste de l'app.
                'label' => $day->locale('fr')->isoFormat('ddd'),
                'count' => $completedLast7Days->get($key, collect())->count(),
            ];
        })->values();

        return Inertia::render('dashboard', [
            'stats' => $stats,
            'recentActivity' => $recentActivity,
            'welcome' => [
                'first_name' => explode(' ', trim($user->name))[0],
                'today' => $localNow->toDateString(),
                'plan' => $plan?->value,
                'plan_label' => $plan?->label(),
                'appointments_used' => $appointmentsUsed,
                'appointments_limit' => $appointmentsLimit,
                'employees_used' => $employeesUsed,
                'employees_limit' => $employeeLimit,
                // Même Policy que celle qui protège réellement `/appointments/create` — le bouton
                // "Create a job" de la bannière ne doit jamais être montré à un rôle qui recevrait
                // un 403 en le suivant (employee : `AppointmentPolicy::create()` est owner/manager
                // uniquement), jamais une règle de rôle dupliquée ici.
                'can_create_appointment' => $user->can('create', Appointment::class),
            ],
            'kpis' => $kpis,
            'todaysAppointments' => $todaysAppointments,
            'employees' => $employees,
            'weeklyActivity' => $weeklyActivity,
        ]);
    }
}
