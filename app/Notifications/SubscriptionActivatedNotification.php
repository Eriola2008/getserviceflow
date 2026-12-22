<?php

namespace App\Notifications;

use App\Models\Organization;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Mission de finalisation, Partie H (audit emails) : envoyée dès que Paddle confirme un abonnement
 * `active` — premier paiement réussi OU réactivation après `past_due`/`paused`/`canceled`. Un seul
 * message pour les deux cas (le libellé reste correct dans les deux situations) plutôt que deux
 * notifications quasi identiques.
 */
class SubscriptionActivatedNotification extends Notification
{
    use Queueable;

    public function __construct(private readonly Organization $organization) {}

    /**
     * `database` en plus de `mail` (mission notifications in-app) : l'owner voit aussi cette
     * confirmation dans la cloche de notifications du site, pas seulement par e-mail.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail', 'database'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Your ServiceFlow subscription is active')
            ->greeting('Hello,')
            ->line("The ServiceFlow subscription for \"{$this->organization->name}\" is now active. Thank you for subscribing.")
            ->action('View your subscription', route('billing.index'));
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'Subscription active',
            'body' => "Your ServiceFlow subscription for \"{$this->organization->name}\" is now active.",
            'url' => route('billing.index'),
        ];
    }
}
