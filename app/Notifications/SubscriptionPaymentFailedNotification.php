<?php

namespace App\Notifications;

use App\Models\Organization;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Mission de finalisation, Partie 4 (audit des notifications) : envoyée dès que Paddle signale un
 * abonnement `past_due` (paiement échoué). Paddle gère lui-même les nouvelles tentatives
 * (politique configurée dans le dashboard Paddle, jamais réimplémentée ici) — ce message informe
 * seulement l'organisation, il ne déclenche aucune tentative.
 */
class SubscriptionPaymentFailedNotification extends Notification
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
            ->subject('Action requise : votre paiement ServiceFlow a échoué')
            ->greeting('Bonjour,')
            ->line("Nous n'avons pas pu traiter le dernier paiement de l'abonnement ServiceFlow de « {$this->organization->name} ».")
            ->line('Merci de mettre à jour votre moyen de paiement pour garder votre abonnement actif. Vos données sont en sécurité et n\'ont pas été affectées.')
            ->action('Mettre à jour le moyen de paiement', route('billing.index'));
    }
}
