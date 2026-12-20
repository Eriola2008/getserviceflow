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
            ->subject('Your ServiceFlow subscription has been canceled')
            ->greeting('Hello,')
            ->line("The ServiceFlow subscription for \"{$this->organization->name}\" has been canceled.")
            ->line('Your clients, appointments, invoices and all your other data are safe and have not been deleted. You can resubscribe at any time to restore full access.')
            ->action('Resubscribe', route('billing.index'));
    }
}
