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
            ->subject('Votre abonnement ServiceFlow est actif')
            ->greeting('Bonjour,')
            ->line("L'abonnement ServiceFlow de « {$this->organization->name} » est désormais actif. Merci de votre confiance.")
            ->action('Voir mon abonnement', route('billing.index'));
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'Abonnement actif',
            'body' => "L'abonnement ServiceFlow de « {$this->organization->name} » est désormais actif.",
            'url' => route('billing.index'),
        ];
    }
}
