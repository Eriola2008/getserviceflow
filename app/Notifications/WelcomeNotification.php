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
            'title' => 'Bienvenue sur ServiceFlow',
            'body' => 'Votre compte est prêt — créez votre organisation pour commencer.',
            'url' => null,
        ];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Bienvenue sur ServiceFlow')
            ->greeting("Bonjour {$notifiable->name},")
            ->line('Votre compte ServiceFlow est prêt.')
            ->line('Créez votre organisation pour commencer à gérer vos clients, votre équipe et vos missions au même endroit.')
            ->action('Créer mon organisation', route('organization.create'))
            ->line('Si vous n\'êtes pas à l\'origine de la création de ce compte, vous pouvez ignorer cet e-mail en toute sécurité.');
    }
}
