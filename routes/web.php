<?php

use App\Http\Controllers\AppointmentController;
use App\Http\Controllers\AppointmentPhotoController;
use App\Http\Controllers\AppointmentReportController;
use App\Http\Controllers\BillingController;
use App\Http\Controllers\ChecklistController;
use App\Http\Controllers\ContractController;
use App\Http\Controllers\CustomerController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\InvitationAcceptanceController;
use App\Http\Controllers\InvoiceController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\OrganizationController;
use App\Http\Controllers\OrganizationCreationController;
use App\Http\Controllers\OrganizationInvitationController;
use App\Http\Controllers\OrganizationMemberController;
use App\Http\Controllers\PaddleWebhookController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\ServiceController;
use App\Http\Controllers\SubscriptionPlanSelectionController;
use Illuminate\Foundation\Vite;
use Illuminate\Support\Facades\Route;

// Servi par une route, jamais un fichier statique `public/sw.js` : `CACHE_VERSION` (voir
// resources/views/sw.blade.php) est dérivée du hash du manifest Vite, afin que les octets de ce
// fichier changent à chaque `npm run build` — c'est ce qui permet au navigateur de détecter une
// nouvelle version du Service Worker. Un fichier statique à version codée en dur ne changerait
// jamais d'octets d'un déploiement à l'autre, et servirait indéfiniment un bundle JS périmé aux
// navigateurs déjà visités (Cache First sur `/build/`, voir le fichier). `Cache-Control: no-cache`
// explicite : ce fichier ne doit jamais lui-même être mis en cache HTTP, sous peine de retarder la
// détection de nouvelle version par le navigateur.
Route::get('/sw.js', function () {
    $manifestPath = public_path('build/manifest.json');
    $version = 'serviceflow-static-'.(file_exists($manifestPath) ? substr(md5_file($manifestPath), 0, 12) : 'dev');

    return response()
        ->view('sw', ['version' => $version])
        ->header('Content-Type', 'application/javascript')
        ->header('Cache-Control', 'no-cache, must-revalidate');
})->name('service-worker');

// Diagnostic temporaire (déploiement Railway/domaine personnalisé, 2026-12-23) : sera retiré dans
// le commit qui applique le vrai correctif, une fois les en-têtes réels confirmés.
Route::get('/__diag', function () {
    $vite = app(Vite::class);

    return response()->json([
        'root' => request()->root(),
        'asset_helper' => asset('build/assets/test.js'),
        'url_to' => url('/'),
        'url_generator_asset' => app('url')->asset('build/assets/test.js'),
        'vite_asset' => rescue(fn () => (string) $vite('resources/js/app.tsx'), 'ERROR: '.'could not resolve'),
        'host_header' => request()->getHost(),
        'raw_host_server_var' => request()->server('HTTP_HOST'),
        'x_forwarded_host' => request()->header('X-Forwarded-Host'),
        'x_forwarded_proto' => request()->header('X-Forwarded-Proto'),
        'x_forwarded_for' => request()->header('X-Forwarded-For'),
        'app_url_config' => config('app.url'),
        'app_asset_url_config' => config('app.asset_url'),
        'env_asset_url' => env('ASSET_URL'),
        'is_secure' => request()->isSecure(),
        'trusted_proxies' => request()->getTrustedProxies(),
        'config_cached' => app()->configurationIsCached(),
        'routes_cached' => app()->routesAreCached(),
        // Jamais 'key'/'previous_keys' (secret) : uniquement les clés non sensibles utiles au
        // diagnostic, listées explicitement plutôt qu'un dump complet de config('app').
        'app_config_keys_present' => array_keys(config('app')),
        'app_config_name' => config('app.name'),
        'app_config_env' => config('app.env'),
        'config_cache_file_exists' => file_exists(base_path('bootstrap/cache/config.php')),
        'config_cache_mtime' => file_exists(base_path('bootstrap/cache/config.php'))
            ? date('Y-m-d H:i:s', filemtime(base_path('bootstrap/cache/config.php')))
            : null,
        'app_php_mtime' => date('Y-m-d H:i:s', filemtime(base_path('config/app.php'))),
        'web_php_mtime' => date('Y-m-d H:i:s', filemtime(base_path('routes/web.php'))),
        'raw_config_app_php_md5' => md5_file(base_path('config/app.php')),
        'git_head_file_exists' => file_exists(base_path('.git/HEAD')),
        'container_now' => now()->toDateTimeString(),
    ]);
});

// `tenant.resolve` (résolution seule, jamais de rejet) : la sidebar/barre de navigation doit
// connaître l'organisation active d'un visiteur déjà connecté sur ces deux pages publiques
// aussi — mais jamais de middleware `auth`/`tenant` complet, un visiteur anonyme doit toujours
// pouvoir les consulter.
Route::middleware('tenant.resolve')->group(function () {
    Route::inertia('/', 'welcome')->name('home');

    Route::inertia('/pricing', 'pricing')->name('pricing');
});

// Pages légales exigées par la vérification de compte Paddle (Terms, Privacy, Refund Policy) —
// statiques, jamais de données d'organisation, aucun middleware tenant nécessaire.
Route::inertia('/privacy', 'legal/privacy')->name('legal.privacy');
Route::inertia('/terms', 'legal/terms')->name('legal.terms');
Route::inertia('/refund-policy', 'legal/refund-policy')->name('legal.refund-policy');

// `tenant.resolve` (résolution seule, jamais de rejet) : permet à la barre latérale de connaître
// l'organisation active et le rôle de l'utilisateur sur toute page authentifiée, y compris celles
// qui ne sont pas elles-mêmes tenant-aware.
Route::middleware(['auth', 'tenant.resolve', 'subscription.plan.required'])->group(function () {
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');
});

// Création d'une organisation : volontairement hors du groupe `tenant` (l'utilisateur n'en a pas
// encore). Ne permet jamais de rejoindre une organisation existante par identifiant — seule une
// organisation neuve est créée ici, avec l'utilisateur courant comme owner.
Route::middleware(['auth'])->group(function () {
    Route::get('organization/new', [OrganizationCreationController::class, 'create'])->name('organization.create');
    Route::post('organization/new', [OrganizationCreationController::class, 'store'])->name('organization.store');
});

// Cloche de notifications (mission notifications) : accessible dès l'inscription, avant même la
// création d'une organisation (`WelcomeNotification`) — jamais `tenant`/`tenant.resolve`, une
// notification appartient à une personne, jamais à un tenant.
Route::middleware(['auth'])->prefix('notifications')->name('notifications.')->group(function () {
    Route::get('/', [NotificationController::class, 'index'])->name('index');
    Route::post('{notification}/read', [NotificationController::class, 'markAsRead'])->name('read');
    Route::post('read-all', [NotificationController::class, 'markAllAsRead'])->name('read-all');
});

// Choix obligatoire de la formule juste après la création d'une organisation (correction audit
// permissions, Partie 2.1), avant tout accès au reste du produit — `tenant.resolve` uniquement
// (jamais `tenant` complet) : l'organisation n'a encore aucun abonnement à ce stade, un `tenant`
// complet la rejetterait via `EnsureSubscriptionAllowsWrites` pour les écritures. Jamais dans le
// groupe `subscription.plan.required` ci-dessous, pour ne jamais se rediriger elle-même en boucle.
Route::middleware(['auth', 'tenant.resolve'])->group(function () {
    Route::get('organization/plan', [SubscriptionPlanSelectionController::class, 'create'])->name('organization.plan.create');
    Route::post('organization/plan', [SubscriptionPlanSelectionController::class, 'store'])->name('organization.plan.store');
});

// Acceptation d'une invitation : public par nature (04_SECURITY_AND_PERMISSIONS.md §9), la
// personne qui accepte n'a pas encore de session/appartenance à résoudre par le middleware tenant.
Route::middleware(['throttle:12,1'])->group(function () {
    Route::get('invitations/{token}', [InvitationAcceptanceController::class, 'show'])->name('invitations.show');
    Route::post('invitations/{token}/accept', [InvitationAcceptanceController::class, 'accept'])->name('invitations.accept');
});

Route::middleware(['auth', 'tenant'])->prefix('organization')->group(function () {
    Route::get('/', [OrganizationController::class, 'edit'])->name('organization.edit');
    Route::patch('/', [OrganizationController::class, 'update'])->name('organization.update');

    Route::get('collaborators', [OrganizationMemberController::class, 'index'])->name('organization.collaborators');

    Route::name('organization-members.')->prefix('members')->group(function () {
        Route::patch('{member}/role', [OrganizationMemberController::class, 'updateRole'])->name('update-role');
        Route::post('{member}/deactivate', [OrganizationMemberController::class, 'deactivate'])->name('deactivate');
        Route::post('{member}/reactivate', [OrganizationMemberController::class, 'reactivate'])->name('reactivate');
    });

    Route::name('organization-invitations.')->group(function () {
        Route::get('invitations', [OrganizationInvitationController::class, 'index'])->name('index');
        Route::post('invitations', [OrganizationInvitationController::class, 'store'])->name('store');
        Route::post('invitations/{invitation}/resend', [OrganizationInvitationController::class, 'resend'])->name('resend');
        Route::delete('invitations/{invitation}', [OrganizationInvitationController::class, 'destroy'])->name('destroy');
    });
});

// Phase 4 — Gestion des clients (customers). Groupe distinct de `organization/*` : les clients
// sont une ressource métier à part entière, pas une sous-ressource de l'organisation.
Route::middleware(['auth', 'tenant'])->prefix('customers')->name('customers.')->group(function () {
    Route::get('/', [CustomerController::class, 'index'])->name('index');
    Route::get('create', [CustomerController::class, 'create'])->name('create');
    Route::post('/', [CustomerController::class, 'store'])->name('store');
    Route::get('{customer}/edit', [CustomerController::class, 'edit'])->name('edit');
    Route::patch('{customer}', [CustomerController::class, 'update'])->name('update');
    Route::post('{customer}/archive', [CustomerController::class, 'archive'])->name('archive');
    Route::post('{customer}/restore', [CustomerController::class, 'restore'])->name('restore');
});

// Phase 6 — Catalogue de services. Groupe distinct de `customers/*` : un service est une
// ressource métier à part entière (03_DATABASE_SCHEMA.md §5).
Route::middleware(['auth', 'tenant'])->prefix('services')->name('services.')->group(function () {
    Route::get('/', [ServiceController::class, 'index'])->name('index');
    Route::get('create', [ServiceController::class, 'create'])->name('create');
    Route::post('/', [ServiceController::class, 'store'])->name('store');
    Route::get('{service}/edit', [ServiceController::class, 'edit'])->name('edit');
    Route::patch('{service}', [ServiceController::class, 'update'])->name('update');
    Route::post('{service}/deactivate', [ServiceController::class, 'deactivate'])->name('deactivate');
    Route::post('{service}/reactivate', [ServiceController::class, 'reactivate'])->name('reactivate');
});

// Phase 8 — Catalogue de checklists. Même patron de lecture que `services` : employee en lecture
// seule, owner/manager en gestion (04_SECURITY_AND_PERMISSIONS.md §3.1).
Route::middleware(['auth', 'tenant'])->prefix('checklists')->name('checklists.')->group(function () {
    Route::get('/', [ChecklistController::class, 'index'])->name('index');
    Route::get('create', [ChecklistController::class, 'create'])->name('create');
    Route::post('/', [ChecklistController::class, 'store'])->name('store');
    Route::get('{checklist}/edit', [ChecklistController::class, 'edit'])->name('edit');
    Route::patch('{checklist}', [ChecklistController::class, 'update'])->name('update');
    Route::post('{checklist}/deactivate', [ChecklistController::class, 'deactivate'])->name('deactivate');
    Route::post('{checklist}/reactivate', [ChecklistController::class, 'reactivate'])->name('reactivate');
});

// Phase 6 — Gestion des contrats. `employee` n'a aucun accès à ce groupe
// (04_SECURITY_AND_PERMISSIONS.md §3.1), contrairement à `services` qui lui reste lisible.
Route::middleware(['auth', 'tenant'])->prefix('contracts')->name('contracts.')->group(function () {
    Route::get('/', [ContractController::class, 'index'])->name('index');
    Route::get('create', [ContractController::class, 'create'])->name('create');
    Route::post('/', [ContractController::class, 'store'])->name('store');
    Route::get('{contract}/edit', [ContractController::class, 'edit'])->name('edit');
    Route::patch('{contract}', [ContractController::class, 'update'])->name('update');
    Route::post('{contract}/pause', [ContractController::class, 'pause'])->name('pause');
    Route::post('{contract}/resume', [ContractController::class, 'resume'])->name('resume');
    Route::post('{contract}/end', [ContractController::class, 'end'])->name('end');
    Route::post('{contract}/cancel', [ContractController::class, 'cancel'])->name('cancel');
    Route::post('{contract}/generate-appointments', [ContractController::class, 'generateAppointments'])->name('generate-appointments');
});

// Phase 7 — Planification et interventions. `employee` conserve un accès restreint : lecture
// limitée à ses propres affectations (filtré en contrôleur) et transitions de statut bornées à
// in_progress/completed sur ses interventions (04_SECURITY_AND_PERMISSIONS.md, AppointmentPolicy).
Route::middleware(['auth', 'tenant'])->prefix('appointments')->name('appointments.')->group(function () {
    Route::get('/', [AppointmentController::class, 'index'])->name('index');
    Route::get('calendar', [AppointmentController::class, 'calendar'])->name('calendar');
    Route::get('create', [AppointmentController::class, 'create'])->name('create');
    Route::post('/', [AppointmentController::class, 'store'])->name('store');
    Route::get('{appointment}/edit', [AppointmentController::class, 'edit'])->name('edit');
    Route::patch('{appointment}', [AppointmentController::class, 'update'])->name('update');
    Route::post('{appointment}/cancel', [AppointmentController::class, 'cancel'])->name('cancel');
    Route::post('{appointment}/reschedule', [AppointmentController::class, 'reschedule'])->name('reschedule');
    Route::post('{appointment}/assign', [AppointmentController::class, 'assign'])->name('assign');
    Route::delete('{appointment}/assignments/{assignment}', [AppointmentController::class, 'unassign'])->name('unassign');
    Route::post('{appointment}/confirm', [AppointmentController::class, 'confirm'])->name('confirm');
    Route::post('{appointment}/start', [AppointmentController::class, 'start'])->name('start');
    Route::post('{appointment}/complete', [AppointmentController::class, 'complete'])->name('complete');
    Route::post('{appointment}/no-show', [AppointmentController::class, 'noShow'])->name('no-show');

    // Photos d'intervention (Phase 7.1) — `show` sert les octets eux-mêmes, jamais une URL
    // publique/`storage:link` : disque `local` privé + Policy à chaque requête.
    Route::post('{appointment}/photos', [AppointmentPhotoController::class, 'store'])->name('photos.store');
    Route::get('{appointment}/photos/{photo}', [AppointmentPhotoController::class, 'show'])->name('photos.show');
    Route::delete('{appointment}/photos/{photo}', [AppointmentPhotoController::class, 'destroy'])->name('photos.destroy');

    // Rapports d'intervention (Phase 8, décision B) — append-only : aucune route update/destroy.
    // `reports.create` accepte `?corrects=<id>` pour pré-remplir un formulaire de correction.
    Route::get('{appointment}/reports/create', [AppointmentReportController::class, 'create'])->name('reports.create');
    Route::post('{appointment}/reports', [AppointmentReportController::class, 'store'])->name('reports.store');
});

// Phase 9 — Facturation. `employee` n'a aucun accès à ce groupe (04_SECURITY_AND_PERMISSIONS.md
// §3.1 « Gestion des factures »/« Gestion des paiements » : FULL owner/FULL manager/NONE employee).
Route::middleware(['auth', 'tenant'])->prefix('invoices')->name('invoices.')->group(function () {
    Route::get('/', [InvoiceController::class, 'index'])->name('index');
    Route::get('create', [InvoiceController::class, 'create'])->name('create');
    Route::post('/', [InvoiceController::class, 'store'])->name('store');
    Route::get('{invoice}/edit', [InvoiceController::class, 'edit'])->name('edit');
    Route::patch('{invoice}', [InvoiceController::class, 'update'])->name('update');
    Route::delete('{invoice}', [InvoiceController::class, 'destroy'])->name('destroy');
    Route::post('{invoice}/issue', [InvoiceController::class, 'issue'])->name('issue');
    Route::post('{invoice}/send', [InvoiceController::class, 'send'])->name('send');
    Route::post('{invoice}/cancel', [InvoiceController::class, 'cancel'])->name('cancel');
    Route::post('{invoice}/payments', [InvoiceController::class, 'recordPayment'])->name('payments.store');
});

Route::middleware(['auth', 'tenant'])->prefix('payments')->name('payments.')->group(function () {
    Route::get('/', [PaymentController::class, 'index'])->name('index');
});

// Mission Paddle — owner uniquement (même restriction que /organization, Gate::allows('manage-organization')).
Route::middleware(['auth', 'tenant'])->group(function () {
    Route::get('billing', [BillingController::class, 'index'])->name('billing.index');

    // Redirection Paddle (`settings.successUrl` du checkout overlay) après un paiement — jamais la
    // preuve qu'un abonnement est actif : l'activation réelle reste exclusivement le webhook
    // (`PaddleWebhookController`), potentiellement pas encore livré au moment de cet affichage.
    Route::get('billing/success', [BillingController::class, 'success'])->name('billing.success');
});

// Serveur-à-serveur (Paddle -> ServiceFlow) : jamais de session/CSRF (voir bootstrap/app.php),
// jamais de middleware `tenant` (aucun utilisateur authentifié, organisation retrouvée via
// `custom_data` dans le corps vérifié — PaddleWebhookController/ProcessPaddleWebhookEvent).
Route::post('paddle/webhook', [PaddleWebhookController::class, 'handle'])->name('paddle.webhook');

require __DIR__.'/settings.php';
require __DIR__.'/client.php';
