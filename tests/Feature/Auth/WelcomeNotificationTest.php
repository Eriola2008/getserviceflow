<?php

use App\Models\User;
use App\Notifications\WelcomeNotification;
use Illuminate\Support\Facades\Notification;

/**
 * Mission notifications in-app : `database` seul (jamais `mail`, déjà couvert par l'e-mail de
 * vérification natif de Laravel, voir `WelcomeNotification`) dès l'inscription.
 */
it('notifies a new user in-app on registration, without a duplicate welcome email', function () {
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
        fn (WelcomeNotification $notification, array $channels) => $channels === ['database'],
    );
});
