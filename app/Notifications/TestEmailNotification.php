<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Envoyée uniquement par `MailTestController` (page Réglages > Email test, owner uniquement) —
 * jamais déclenchée par un événement métier. Sert à vérifier qu'un mailer réellement configuré
 * (SMTP Brevo/Resend/Gmail, voir `.env.example`) accepte bien d'envoyer, jamais à confirmer
 * qu'elle atterrit en boîte de réception (ce que ServiceFlow ne peut pas observer depuis le
 * serveur) : absence d'exception au moment de l'envoi == acceptée par le fournisseur SMTP.
 */
class TestEmailNotification extends Notification
{
    use Queueable;

    public function __construct(private readonly string $mailer, private readonly ?string $host) {}

    /**
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('ServiceFlow — test email')
            ->greeting('Hello,')
            ->line('This is a test email sent from your ServiceFlow installation to confirm outgoing mail is really working.')
            ->line("Mailer: {$this->mailer}".($this->host !== null ? " ({$this->host})" : ''))
            ->line('If you received this, password reset emails, appointment confirmations, invoices, invitations and subscription notifications will all reach your customers and team the same way.');
    }
}
