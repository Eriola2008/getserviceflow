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
            ->subject('ServiceFlow — e-mail de test')
            ->greeting('Bonjour,')
            ->line('Ceci est un e-mail de test envoyé depuis votre installation ServiceFlow pour confirmer que l\'envoi de courrier fonctionne réellement.')
            ->line("Expéditeur : {$this->mailer}".($this->host !== null ? " ({$this->host})" : ''))
            ->line('Si vous avez reçu cet e-mail, les e-mails de réinitialisation de mot de passe, confirmations de rendez-vous, factures, invitations et notifications d\'abonnement atteindront tous vos clients et votre équipe de la même façon.');
    }
}
