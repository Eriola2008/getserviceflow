<?php

use App\Http\Controllers\Settings\MailTestController;
use App\Http\Controllers\Settings\ProfileController;
use App\Http\Controllers\Settings\SecurityController;
use Illuminate\Auth\Middleware\RequirePassword;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'tenant.resolve'])->group(function () {
    Route::redirect('settings', '/settings/profile');

    Route::get('settings/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('settings/profile', [ProfileController::class, 'update'])->name('profile.update');
});

Route::middleware(['auth', 'verified', 'tenant.resolve'])->group(function () {
    Route::delete('settings/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    Route::get('settings/security', [SecurityController::class, 'edit'])
        ->middleware(RequirePassword::class)
        ->name('security.edit');

    Route::put('settings/password', [SecurityController::class, 'update'])
        ->middleware('throttle:6,1')
        ->name('user-password.update');

    Route::inertia('settings/appearance', 'settings/appearance')->name('appearance.edit');

    // Owner uniquement (`Gate::allows('manage-organization')`, vérifié dans le contrôleur —
    // jamais seulement masqué côté navigation) : diagnostic d'envoi d'e-mails réel, pas une page
    // applicative de l'organisation.
    Route::get('settings/mail-test', [MailTestController::class, 'edit'])->name('settings.mail-test.edit');
    Route::post('settings/mail-test', [MailTestController::class, 'send'])
        ->middleware('throttle:6,1')
        ->name('settings.mail-test.send');
});

Route::get('.well-known/passkey-endpoints', function () {
    return response()->json([
        'enroll' => route('security.edit'),
        'manage' => route('security.edit'),
    ]);
})->name('well-known.passkeys');
