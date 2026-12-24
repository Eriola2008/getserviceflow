<?php

namespace App\Notifications;

use App\Models\Organization;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Mission de finalisation, Partie 2.3 : rappel J-1 avant la fin de l'essai gratuit de 14 jours,
 * envoyé au(x) owner(s) actif(s) de l'organisation. Deuxième notification envoyée par e-mail réel
 * (la première étant `OrganizationInvitationNotification`) — exception explicite au canal interne
 * V1, justifiée ici par l'exigence commerciale de la mission plutôt que par la spécification V1
 * d'origine.
 */
class TrialEndingReminderNotification extends Notification
{
    use Queueable;

    public function __construct(private readonly Organization $organization) {}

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
            ->subject('Votre essai gratuit ServiceFlow se termine demain')
            ->greeting('Bonjour,')
            ->line("Votre essai gratuit pour « {$this->organization->name} » se termine demain.")
            ->line('Choisissez une offre dès maintenant pour conserver un accès ininterrompu — vos clients, missions, factures et toutes vos autres données resteront toujours en sécurité, quelle que soit votre décision.')
            ->action('Choisir mon offre', route('billing.index'));
    }
}
