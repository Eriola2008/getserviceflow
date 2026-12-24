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
            ->subject('Action needed: your ServiceFlow payment failed')
            ->greeting('Hello,')
            ->line("We couldn't process the latest payment for \"{$this->organization->name}\"'s ServiceFlow subscription.")
            ->line('Please update your payment method to keep your subscription active. Your data is safe and has not been affected.')
            ->action('Update payment method', route('billing.index'));
    }
}
