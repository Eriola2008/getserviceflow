<?php

use App\Http\Controllers\AppointmentController;
use App\Http\Controllers\AppointmentInternalMessageController;
use App\Http\Controllers\AppointmentPhotoController;
use App\Http\Controllers\AppointmentReportController;
use App\Http\Controllers\AppointmentRequestController;
use App\Http\Controllers\BillingController;
use App\Http\Controllers\CashCollectionController;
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
use App\Http\Controllers\PaymentProofController;
use App\Http\Controllers\PushSubscriptionController;
use App\Http\Controllers\ServiceController;
use App\Http\Controllers\SubscriptionPlanSelectionController;
use Illuminate\Http\Request;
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

// Correctif de précision (PWA mobile, 2026-12-25) : servi par une route, jamais un fichier
// statique `public/manifest.webmanifest` (même raisonnement que `/sw.js` juste au-dessus) — ce
// projet a TROIS espaces avec des URLs racines totalement différentes (`/dashboard` pour
// owner/manager/employé, `/client` pour le portail client, guard `customer` entièrement séparé).
// Un `start_url` statique pointant toujours vers `/dashboard` faisait atterrir un client qui
// installe l'app sur une page qu'il n'a jamais le droit de voir (bug réel trouvé en auditant
// l'installabilité PWA du portail client). `id` suit `start_url` : un même appareil peut donc
// installer à la fois une icône "espace client" et une icône "espace équipe" côte à côte, l'OS
// les traitant comme deux PWA distinctes plutôt qu'une seule qui se marche dessus.
Route::get('/manifest.webmanifest', function (Request $request) {
    if ($request->user('customer')) {
        $startUrl = '/client';
        $shortcuts = [
            ['name' => 'Request a service', 'short_name' => 'Request', 'url' => '/client/appointment-requests/create', 'description' => 'Ask for a new service'],
            ['name' => 'Invoices', 'short_name' => 'Invoices', 'url' => '/client/invoices', 'description' => 'View and pay your invoices'],
        ];
    } elseif ($request->user()) {
        $startUrl = '/dashboard';
        $shortcuts = [
            ['name' => 'New appointment', 'short_name' => 'Appointment', 'url' => '/appointments/create', 'description' => 'Schedule a new appointment'],
            ['name' => 'Add a customer', 'short_name' => 'Customer', 'url' => '/customers/create', 'description' => 'Save a new customer'],
        ];
    } else {
        $startUrl = '/';
        $shortcuts = [];
    }

    return response()
        ->view('manifest', ['startUrl' => $startUrl, 'shortcuts' => $shortcuts])
        ->header('Content-Type', 'application/manifest+json')
        // Jamais mis en cache par le navigateur : son contenu dépend de QUI est connecté sur CET
        // appareil au moment de la requête — un appareil partagé où un client se déconnecte et où
        // un autre client (ou un membre de l'équipe) se connecte ensuite ne doit jamais recevoir
        // un manifeste au `start_url` périmé depuis une réponse mise en cache.
        ->header('Cache-Control', 'no-cache, must-revalidate');
})->name('manifest');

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
    // Correctif de précision (2026-12-25) : entrée de sidebar "Notifications" dédiée (espace
    // employé) — page Inertia complète, distincte de `index()` ci-dessus (JSON, dropdown de la
    // cloche uniquement). Même source de données, deux présentations.
    Route::get('history', [NotificationController::class, 'page'])->name('page');
    Route::post('{notification}/read', [NotificationController::class, 'markAsRead'])->name('read');
    Route::post('read-all', [NotificationController::class, 'markAllAsRead'])->name('read-all');
});

// Correctif de précision (2026-12-25) : entrée de sidebar "Payments" de l'espace employé — jamais
// les finances de l'organisation entière (voir garde d'isolation dans `CashCollectionController`).
Route::middleware(['auth', 'tenant'])->prefix('collections')->name('collections.')->group(function () {
    Route::get('/', [CashCollectionController::class, 'index'])->name('index');
    Route::post('{invoice}/declare-cash-received', [CashCollectionController::class, 'declare'])->name('declare');
});

// Abonnements push (notifications navigateur, 2026-12-24) — même raisonnement que le groupe
// `notifications` ci-dessus : appartient à la personne, jamais à un tenant, donc `auth` seul.
Route::middleware(['auth'])->prefix('push-subscriptions')->name('push-subscriptions.')->group(function () {
    Route::post('/', [PushSubscriptionController::class, 'store'])->name('store');
    Route::delete('/', [PushSubscriptionController::class, 'destroy'])->name('destroy');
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
    Route::post('{customer}/resend-invitation', [CustomerController::class, 'resendInvitation'])->name('resend-invitation');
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
    Route::post('{appointment}/validate', [AppointmentController::class, 'validateCompletion'])->name('validate');
    Route::post('{appointment}/request-correction', [AppointmentController::class, 'requestCorrection'])->name('request-correction');
    Route::post('{appointment}/no-show', [AppointmentController::class, 'noShow'])->name('no-show');

    // Lot 5 : messagerie interne à l'équipe (texte et/ou note vocale), jamais exposée au client.
    Route::post('{appointment}/internal-messages', [AppointmentInternalMessageController::class, 'store'])->name('internal-messages.store');

    // Correctif de précision (2026-12-25) : owner/manager répond dans le fil CLIENT existant —
    // jamais l'employé (voir `AppointmentPolicy::manageClientMessages()`).
    Route::post('{appointment}/messages', [AppointmentController::class, 'sendMessage'])->name('messages.store');
    Route::get('{appointment}/internal-messages/{message}/voice', [AppointmentInternalMessageController::class, 'showVoice'])->name('internal-messages.voice');

    // AJOUT 2 C (ajustement de prix sur place) : proposé par l'employé, validé/corrigé ou refusé
    // par owner/manager — jamais appliqué tant que ce dernier n'a pas tranché.
    Route::post('{appointment}/price-adjustment', [AppointmentController::class, 'proposePriceAdjustment'])->name('price-adjustment.propose');
    Route::post('{appointment}/price-adjustment/approve', [AppointmentController::class, 'approvePriceAdjustment'])->name('price-adjustment.approve');
    Route::post('{appointment}/price-adjustment/decline', [AppointmentController::class, 'declinePriceAdjustment'])->name('price-adjustment.decline');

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

// Demandes de mission soumises par un client (owner request, 2026-12-24) — même garde que le
// groupe `appointments` ci-dessus (owner/manager uniquement, un employé ne gère jamais la demande
// d'un client).
Route::middleware(['auth', 'tenant'])->prefix('appointment-requests')->name('appointment-requests.')->group(function () {
    Route::get('/', [AppointmentRequestController::class, 'index'])->name('index');
    Route::get('{appointmentRequest}/photos/{photo}', [AppointmentRequestController::class, 'showPhoto'])->name('photos.show');
    Route::get('{appointmentRequest}/voice', [AppointmentRequestController::class, 'showVoice'])->name('voice.show');
    Route::post('{appointmentRequest}/offer-price', [AppointmentRequestController::class, 'offerPrice'])->name('offer-price');
    Route::post('{appointmentRequest}/decline', [AppointmentRequestController::class, 'decline'])->name('decline');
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

// Lot 8c : preuves de paiement manuel soumises par le client (ou l'employé, "espèces reçues") —
// owner/manager seulement (PaymentProofPolicy), jamais l'employé.
Route::middleware(['auth', 'tenant'])->prefix('payment-proofs')->name('payment-proofs.')->group(function () {
    Route::get('{proof}/photo', [PaymentProofController::class, 'showPhoto'])->name('photo');
    Route::post('{proof}/validate', [PaymentProofController::class, 'validate'])->name('validate');
    Route::post('{proof}/decline', [PaymentProofController::class, 'decline'])->name('decline');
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
