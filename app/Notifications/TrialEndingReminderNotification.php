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
            ->subject('Your ServiceFlow free trial ends tomorrow')
            ->greeting('Hello,')
            ->line("Your free trial for \"{$this->organization->name}\" ends tomorrow.")
            ->line('Choose a plan now to keep uninterrupted access — your clients, appointments, invoices and all your other data will always stay safe, whatever you decide.')
            ->action('Choose my plan', route('billing.index'));
    }
}
