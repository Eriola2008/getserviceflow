<?php

use App\Models\User;
use App\Notifications\WelcomeNotification;
use Illuminate\Support\Facades\Notification;

/**
 * Mission notifications in-app + e-mail de confirmation (Brevo SMTP, 2026-12-24) :
 * `database` ET `mail` dès l'inscription — jamais un lien de vérification à cliquer (la
 * vérification d'e-mail native reste désactivée, voir `User`/`config/fortify.php`), juste un
 * e-mail de bienvenue informatif en plus de la notification in-app.
 */
it('notifies a new user in-app and by email on registration', function () {
    Notification::fake();

    $this->post(route('register.store'), [
        'name' => 'New User',
        'email' => 'newuser@example.test',
        'password' => 'Password123!',
        'password_confirmation' => 'Password123!',
    ])->assertRedirect();

    $user = User::where('email', 'newuser@example.test')->firstOrFail();

    Notification::assertSentTo(
        $user,
        WelcomeNotification::class,
        fn (WelcomeNotification $notification, array $channels) => $channels === ['database', 'mail'],
    );
});
