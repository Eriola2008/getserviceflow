<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * `database` + `mail` : la vérification d'e-mail native de Laravel a été désactivée
 * explicitement (demande du porteur du projet, voir `User` — n'implémente plus
 * `MustVerifyEmail`, et `Features::emailVerification()` est commenté dans `config/fortify.php`)
 * pour ne jamais bloquer un compte derrière un e-mail qui ne partait pas (`MAIL_MAILER=log` en
 * production). Maintenant que l'envoi réel fonctionne (Brevo SMTP, 2026-12-24), ce canal `mail`
 * couvre le e-mail de confirmation/bienvenue demandé — jamais un lien de vérification à cliquer,
 * l'inscription reste immédiate comme décidé précédemment.
 */
class WelcomeNotification extends Notification
{
    use Queueable;

    /**
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['database', 'mail'];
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

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Welcome to ServiceFlow')
            ->greeting("Hi {$notifiable->name},")
            ->line('Your ServiceFlow account is ready.')
            ->line('Create your organization to start managing your clients, your team and your jobs in one place.')
            ->action('Create my organization', route('organization.create'))
            ->line('If you did not create this account, you can safely ignore this email.');
    }
}
