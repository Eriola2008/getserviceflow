<?php

namespace App\Notifications;

use App\Models\Organization;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Mission de finalisation, Partie 4 (audit des notifications) : envoyée dès que Paddle confirme
 * l'annulation d'un abonnement. Les données de l'organisation ne sont jamais supprimées par cette
 * annulation (mission, Partie 2.8) — ce message le rappelle explicitement.
 */
class SubscriptionCanceledNotification extends Notification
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
            ->subject('Votre abonnement ServiceFlow a été annulé')
            ->greeting('Bonjour,')
            ->line("L'abonnement ServiceFlow de « {$this->organization->name} » a été annulé.")
            ->line('Vos clients, missions, factures et toutes vos autres données sont en sécurité et n\'ont pas été supprimées. Vous pouvez vous réabonner à tout moment pour retrouver un accès complet.')
            ->action('Me réabonner', route('billing.index'));
    }
}
