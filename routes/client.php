<?php

use App\Http\Controllers\Client\ClientAppointmentController;
use App\Http\Controllers\Client\ClientAppointmentRequestController;
use App\Http\Controllers\Client\ClientAuthController;
use App\Http\Controllers\Client\ClientContractController;
use App\Http\Controllers\Client\ClientConversationController;
use App\Http\Controllers\Client\ClientDashboardController;
use App\Http\Controllers\Client\ClientInvitationController;
use App\Http\Controllers\Client\ClientInvoiceController;
use App\Http\Controllers\Client\ClientMessagesController;
use App\Http\Controllers\Client\ClientNotificationController;
use App\Http\Controllers\Client\ClientPaymentProofController;
use App\Http\Controllers\Client\ClientProfileController;
use App\Http\Controllers\Client\ClientPushSubscriptionController;
use App\Http\Controllers\Client\ClientSelfRegistrationController;
use Illuminate\Support\Facades\Route;

/**
 * Portail client (demande du porteur du projet, 2026-12-23) — guard `customer` entièrement
 * séparé de `web` (voir config/auth.php) : ni session, ni provider, ni table partagés avec
 * l'espace propriétaire/équipe.
 */
Route::middleware('guest:customer')->prefix('client')->name('client.')->group(function () {
    // Lien de connexion unique (2026-12-26) : `create()` redirige désormais vers `/login` — cette
    // route POST reste en place car c'est exactement ce que `/login` appelle en coulisses pour le
    // guard `customer` (voir `ClientAuthController`). Limiteur DÉDIÉ `client-login` (jamais
    // `login`, voir `FortifyServiceProvider` pour le bug réel que ce partage causait en
    // production : un client épuisait la limite en 2-3 essais au lieu de 5, puisque la tentative
    // `web` qui échoue toujours en premier pour un client consommait déjà une unité du compteur
    // `login`).
    Route::get('login', [ClientAuthController::class, 'create'])->name('login');
    Route::post('login', [ClientAuthController::class, 'store'])->middleware('throttle:client-login')->name('login.store');

    // Auto-inscription client + choix d'entreprise (2026-12-26) : soumis uniquement depuis l'état
    // invité de `/client` (voir `ClientDashboardController::index()`) — limiteur dédié, jamais
    // partagé avec `client-login` (même raisonnement que ce dernier vis-à-vis de `login`).
    Route::post('register', [ClientSelfRegistrationController::class, 'store'])->middleware('throttle:client-register')->name('register.store');
});

// Invitation client par e-mail (2026-12-24) : public par nature (la personne qui clique n'a pas
// encore de session à résoudre), throttlée comme `invitations/{token}` côté équipe.
Route::middleware('throttle:12,1')->prefix('client')->name('client.')->group(function () {
    Route::get('invitations/{token}', [ClientInvitationController::class, 'show'])->name('invitations.show');
    Route::post('invitations/{token}/accept', [ClientInvitationController::class, 'accept'])->name('invitations.accept');
});

Route::post('client/logout', [ClientAuthController::class, 'destroy'])
    ->middleware('auth:customer')
    ->name('client.logout');

// Un seul espace client (retour terrain, 2026-12-26) : `/client` est désormais LE point d'entrée
// unique, invité ou connecté — jamais de middleware d'auth ici, `ClientDashboardController`
// décide lui-même quoi afficher selon l'état (invité : assistant d'auto-inscription ; en attente/
// refusé : écran de statut ; accepté : vrai tableau de bord). Voir aussi
// `AppServiceProvider::configureAuthRedirects()`, qui renvoie tout visiteur non connecté d'une
// route cliente protégée ICI plutôt que vers `/login`.
Route::get('client', [ClientDashboardController::class, 'index'])->name('client.dashboard');

Route::middleware(['auth:customer', 'tenant.client'])->prefix('client')->name('client.')->group(function () {
    // Auto-inscription client + choix d'entreprise (2026-12-26) : tant que la demande n'est pas
    // acceptée, un client ne doit rien pouvoir commander ni consulter d'informations métier de
    // l'organisation — jamais bloqué pour les clients historiques (`join_status` NULL) ni une
    // fois acceptés. Le profil/les notifications/l'inscription aux notifications push restent
    // volontairement accessibles même en attente, pour qu'un client puisse être notifié dès que
    // l'organisation répond.
    Route::middleware('customer.join-accepted')->group(function () {
        Route::get('appointments', [ClientAppointmentController::class, 'index'])->name('appointments.index');
        Route::get('appointments/{appointment}', [ClientAppointmentController::class, 'show'])->name('appointments.show');
        Route::post('appointments/{appointment}/confirm', [ClientAppointmentController::class, 'confirm'])->name('appointments.confirm');
        Route::post('appointments/{appointment}/request-reschedule', [ClientAppointmentController::class, 'requestReschedule'])->name('appointments.request-reschedule');
        Route::post('appointments/{appointment}/request-cancellation', [ClientAppointmentController::class, 'requestCancellation'])->name('appointments.request-cancellation');
        Route::post('appointments/{appointment}/messages', [ClientAppointmentController::class, 'sendMessage'])->name('appointments.messages.store');
        Route::get('appointments/{appointment}/photos/{photo}', [ClientAppointmentController::class, 'showPhoto'])->name('appointments.photos.show');

        Route::get('appointment-requests/create', [ClientAppointmentRequestController::class, 'create'])->name('appointment-requests.create');
        Route::post('appointment-requests', [ClientAppointmentRequestController::class, 'store'])->name('appointment-requests.store');
        Route::post('appointment-requests/{appointmentRequest}/accept-offer', [ClientAppointmentRequestController::class, 'acceptOffer'])->name('appointment-requests.accept-offer');
        Route::post('appointment-requests/{appointmentRequest}/decline-offer', [ClientAppointmentRequestController::class, 'declineOffer'])->name('appointment-requests.decline-offer');

        Route::get('contracts', [ClientContractController::class, 'index'])->name('contracts.index');
        Route::post('contracts/{contract}/sign', [ClientContractController::class, 'sign'])->name('contracts.sign');

        Route::get('invoices', [ClientInvoiceController::class, 'index'])->name('invoices.index');
        Route::get('invoices/{invoice}/pdf', [ClientInvoiceController::class, 'downloadPdf'])->name('invoices.pdf');
        Route::post('invoices/{invoice}/payment-proofs', [ClientPaymentProofController::class, 'store'])->name('invoices.payment-proofs.store');

        Route::get('messages', [ClientMessagesController::class, 'index'])->name('messages.index');

        // Messagerie directe type Messenger (2026-12-26) — distincte de `messages` ci-dessus (fils
        // liés à une mission précise) : le client choisit librement l'owner/manager de son
        // organisation, ou un employé avec qui il a déjà eu une mission (voir
        // `ClientConversationController`). `{organizationMember}` désigne toujours l'AUTRE partie.
        Route::get('conversations', [ClientConversationController::class, 'index'])->name('conversations.index');
        Route::get('conversations/{organizationMember}', [ClientConversationController::class, 'show'])->name('conversations.show');
        Route::post('conversations/{organizationMember}/messages', [ClientConversationController::class, 'store'])->name('conversations.messages.store');
    });

    Route::get('profile', [ClientProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('profile', [ClientProfileController::class, 'update'])->name('profile.update');
    Route::put('profile/password', [ClientProfileController::class, 'updatePassword'])->name('profile.password');

    Route::get('notifications', [ClientNotificationController::class, 'index'])->name('notifications.index');
    Route::post('notifications/{notification}/read', [ClientNotificationController::class, 'markAsRead'])->name('notifications.read');
    Route::post('notifications/read-all', [ClientNotificationController::class, 'markAllAsRead'])->name('notifications.read-all');

    Route::post('push-subscriptions', [ClientPushSubscriptionController::class, 'store'])->name('push-subscriptions.store');
    Route::delete('push-subscriptions', [ClientPushSubscriptionController::class, 'destroy'])->name('push-subscriptions.destroy');
});
