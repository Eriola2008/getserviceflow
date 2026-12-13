<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\InvitationAcceptanceController;
use App\Http\Controllers\OrganizationController;
use App\Http\Controllers\OrganizationCreationController;
use App\Http\Controllers\OrganizationInvitationController;
use App\Http\Controllers\OrganizationMemberController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

// `tenant.resolve` (résolution seule, jamais de rejet) : permet à la barre latérale de connaître
// l'organisation active et le rôle de l'utilisateur sur toute page authentifiée, y compris celles
// qui ne sont pas elles-mêmes tenant-aware.
Route::middleware(['auth', 'verified', 'tenant.resolve'])->group(function () {
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');
});

// Création d'une organisation : volontairement hors du groupe `tenant` (l'utilisateur n'en a pas
// encore). Ne permet jamais de rejoindre une organisation existante par identifiant — seule une
// organisation neuve est créée ici, avec l'utilisateur courant comme owner.
Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('organization/new', [OrganizationCreationController::class, 'create'])->name('organization.create');
    Route::post('organization/new', [OrganizationCreationController::class, 'store'])->name('organization.store');
});

// Acceptation d'une invitation : public par nature (04_SECURITY_AND_PERMISSIONS.md §9), la
// personne qui accepte n'a pas encore de session/appartenance à résoudre par le middleware tenant.
Route::middleware(['throttle:12,1'])->group(function () {
    Route::get('invitations/{token}', [InvitationAcceptanceController::class, 'show'])->name('invitations.show');
    Route::post('invitations/{token}/accept', [InvitationAcceptanceController::class, 'accept'])->name('invitations.accept');
});

Route::middleware(['auth', 'verified', 'tenant'])->prefix('organization')->group(function () {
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

require __DIR__.'/settings.php';
