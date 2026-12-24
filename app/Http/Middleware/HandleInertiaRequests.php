<?php

namespace App\Http\Middleware;

use App\Enums\SubscriptionPlan;
use App\Models\Appointment;
use App\Models\Checklist;
use App\Models\Contract;
use App\Models\Customer;
use App\Models\Invoice;
use App\Models\OrganizationMember;
use App\Models\Service;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                // Portail client (2026-12-23) : TOUJOURS `user('web')` explicite, jamais
                // `user()` seul. Le middleware `Authenticate` (`auth:customer` sur les routes du
                // portail) appelle en interne `Auth::shouldUse('customer')` dès que ce guard
                // s'authentifie — ce qui change le guard PAR DÉFAUT pour le reste de CETTE
                // requête HTTP réelle (pas seulement un raccourci de test). Un `user()` non
                // qualifié ici renverrait alors le `Customer`, pas `null`, et ferait planter
                // `unreadNotifications()` juste en dessous (méthode inexistante sur `Customer`).
                'user' => $request->user('web'),
                // Prop partagée distincte de `user` ci-dessus : un Customer connecté sur le
                // guard `customer` n'est jamais mélangé avec `user`, pour qu'aucune page ne
                // puisse confondre les deux identités par accident.
                'customer' => $request->user('customer'),
            ],
            // Léger (COUNT uniquement, jamais la liste elle-même) : la cloche de notifications
            // affiche ce badge sur chaque page sans requête dédiée, et ne charge la liste complète
            // qu'à l'ouverture du dropdown (voir NotificationController::index()).
            'unreadNotificationsCount' => fn () => $request->user('web')?->unreadNotifications()->count() ?? 0,
            'unreadClientNotificationsCount' => fn () => $request->user('customer')?->unreadNotifications()->count() ?? 0,
            // Clé publique VAPID (jamais la privée) : nécessaire côté navigateur pour
            // `PushManager.subscribe()` — une valeur publique par conception, aucun risque à la
            // partager avec chaque page comme le reste de ces props.
            'vapidPublicKey' => config('webpush.vapid.public_key'),
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
            // Source UNIQUE des informations d'organisation active pour toute l'interface
            // (sidebar, en-têtes de page, etc.) — les contrôleurs de pages ne doivent jamais
            // renvoyer une prop nommée `organization` : Inertia fusionnerait silencieusement leur
            // valeur locale par-dessus celle-ci (même nom de clé), et toute page qui le ferait
            // sans inclure `role`/`canManageCollaborators` casserait la navigation partout où
            // cette prop partagée est utilisée. Les pages ayant besoin de données étendues
            // (ex. l'édition de l'organisation) utilisent un nom de prop distinct
            // (`organizationDetails`), jamais `organization`.
            //
            // Closure : résolu au moment où Inertia construit la réponse, donc après le
            // middleware `tenant`/`tenant.resolve` de la route (qui s'exécute après ce middleware
            // global). Une valeur directe (non différée) verrait toujours un TenantContext non
            // résolu.
            'organization' => fn () => $this->activeOrganizationProp($request),
            // Source UNIQUE des prix/limites des 3 formules (mission de finalisation, Partie 2)
            // — la page d'accueil et `/pricing` consomment cette même prop plutôt que de
            // dupliquer les chiffres en TypeScript. Toujours en USD (voir `SubscriptionPlan::catalog()`),
            // jamais une conversion dans la devise de facturation propre de l'organisation.
            'subscriptionPlans' => fn () => SubscriptionPlan::catalog(),
            'subscriptionTrialDays' => SubscriptionPlan::TRIAL_DAYS,
        ];
    }

    /**
     * @return array{id: int, name: string, timezone: string, role: string|null, canManageCollaborators: bool, canManageCustomers: bool, canManageServices: bool, canManageContracts: bool, canManageAppointments: bool, canManageChecklists: bool, canManageInvoices: bool}|null
     */
    private function activeOrganizationProp(Request $request): ?array
    {
        $customer = $request->user('customer');

        // Portail client (2026-12-23) : un `Customer` connaît sa propre organisation directement
        // (`organization_id`), jamais via une adhésion à choisir — `role`/`canManage*` restent
        // sans objet pour un client, donc `null`/`false`, jamais un concept propriétaire importé
        // par erreur. Ceci alimente notamment `useOrganizationTimezone()`, consommé par les pages
        // du portail client comme par celles du propriétaire.
        if ($customer instanceof Customer) {
            return [
                'id' => $customer->organization_id,
                'name' => $customer->organization->name,
                'timezone' => $customer->organization->timezone,
                'role' => null,
                'canManageCollaborators' => false,
                'canManageCustomers' => false,
                'canManageServices' => false,
                'canManageContracts' => false,
                'canManageAppointments' => false,
                'canManageChecklists' => false,
                'canManageInvoices' => false,
            ];
        }

        $user = $request->user('web');

        if (! $user instanceof User) {
            return null;
        }

        $organization = $user->activeOrganization();

        if ($organization === null) {
            return null;
        }

        return [
            'id' => $organization->id,
            'name' => $organization->name,
            // Audit priorité pré-Phase 10 : source UNIQUE du fuseau d'affichage pour toute
            // l'interface (listes, calendrier, fiches d'intervention...) — jamais celui du
            // navigateur de l'utilisateur, pour que tous les membres d'une même organisation
            // voient les mêmes horaires opérationnels quel que soit leur pays physique.
            'timezone' => $organization->timezone,
            'role' => $user->roleInActiveOrganization()?->value,
            // Même Policy que celle qui protège réellement /organization/collaborators : la
            // sidebar ne doit jamais ré-implémenter cette règle en dur côté client.
            'canManageCollaborators' => $user->can('viewAny', OrganizationMember::class),
            // Idem pour /customers (Phase 4) : CustomerPolicy::viewAny() fait foi, jamais une
            // règle de rôle dupliquée ici ou côté client.
            'canManageCustomers' => $user->can('viewAny', Customer::class),
            // Idem pour /services et /contracts (Phase 6). `canManageServices` est vrai pour
            // owner/manager/employee (lecture seule du catalogue) ; `canManageContracts` est faux
            // pour employee (`04_SECURITY_AND_PERMISSIONS.md` §3.1).
            'canManageServices' => $user->can('viewAny', Service::class),
            'canManageContracts' => $user->can('viewAny', Contract::class),
            // Idem pour /appointments (Phase 7) : AppointmentPolicy::viewAny() fait foi — vraie
            // pour owner/manager/employee, chacun étant filtré à ses propres interventions en
            // contrôleur pour employee (04_SECURITY_AND_PERMISSIONS.md §3.1).
            'canManageAppointments' => $user->can('viewAny', Appointment::class),
            // Idem pour /checklists (Phase 8) : ChecklistPolicy::viewAny() fait foi — vraie pour
            // owner/manager/employee (lecture seule du catalogue, même pattern que Services).
            'canManageChecklists' => $user->can('viewAny', Checklist::class),
            // Idem pour /invoices (Phase 9) : InvoicePolicy::viewAny() fait foi — FULL owner/FULL
            // manager/NONE employee (04_SECURITY_AND_PERMISSIONS.md §3.1 « Gestion des factures »),
            // même patron que Contracts (pas de lecture seule employee).
            'canManageInvoices' => $user->can('viewAny', Invoice::class),
        ];
    }
}
