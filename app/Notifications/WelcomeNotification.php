<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

/**
 * `database` SEUL, jamais `mail` : Laravel envoie déjà automatiquement l'e-mail de vérification
 * (`Illuminate\Auth\Notifications\VerifyEmail`, déclenché par l'événement `Registered` natif,
 * voir `User implements MustVerifyEmail`) dès l'inscription — un second e-mail de bienvenue
 * serait redondant. Cette notification couvre uniquement le volet "notification sur le site"
 * demandé en plus de cet e-mail déjà existant.
 */
class WelcomeNotification extends Notification
{
    use Queueable;

    /**
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['database'];
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'Welcome to ServiceFlow',
            'body' => 'Your account is ready — create your organization to get started.',
            'url' => null,
        ];
    }
}
