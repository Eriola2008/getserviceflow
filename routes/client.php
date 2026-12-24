<?php

use App\Http\Controllers\Client\ClientAppointmentController;
use App\Http\Controllers\Client\ClientAuthController;
use App\Http\Controllers\Client\ClientContractController;
use App\Http\Controllers\Client\ClientDashboardController;
use App\Http\Controllers\Client\ClientInvitationController;
use App\Http\Controllers\Client\ClientInvoiceController;
use Illuminate\Support\Facades\Route;

/**
 * Portail client (demande du porteur du projet, 2026-12-23) — guard `customer` entièrement
 * séparé de `web` (voir config/auth.php) : ni session, ni provider, ni table partagés avec
 * l'espace propriétaire/équipe.
 */
Route::middleware('guest:customer')->prefix('client')->name('client.')->group(function () {
    Route::get('login', [ClientAuthController::class, 'create'])->name('login');
    Route::post('login', [ClientAuthController::class, 'store'])->name('login.store');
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

Route::middleware(['auth:customer', 'tenant.client'])->prefix('client')->name('client.')->group(function () {
    Route::get('/', [ClientDashboardController::class, 'index'])->name('dashboard');
    Route::get('appointments', [ClientAppointmentController::class, 'index'])->name('appointments.index');
    Route::get('contracts', [ClientContractController::class, 'index'])->name('contracts.index');
    Route::get('invoices', [ClientInvoiceController::class, 'index'])->name('invoices.index');
});
