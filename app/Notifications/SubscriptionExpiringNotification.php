<?php

namespace App\Notifications;

use App\Models\Organization;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Correction explicite (demande du porteur du projet, 2026-12-23) : 3 rappels distincts avant la
 * fin de la période PAYÉE en cours (J-3, J-1, jour J) — jamais confondu avec
 * `TrialEndingReminderNotification` (essai gratuit, un seul rappel). `mail` ET `database` : doit
 * apparaître dans la cloche de notifications du site ET par e-mail, les deux demandés
 * explicitement. `$daysRemaining` fixe le texte, jamais recalculé côté vue — la commande qui
 * envoie cette notification (`SendSubscriptionExpirationReminders`) a déjà déterminé exactement
 * quel seuil vient d'être atteint.
 */
class SubscriptionExpiringNotification extends Notification
{
    use Queueable;

    public function __construct(
        private readonly Organization $organization,
        private readonly int $daysRemaining,
    ) {}

    /**
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail', 'database'];
    }

    private function title(): string
    {
        return match ($this->daysRemaining) {
            3 => 'Votre abonnement expire dans 3 jours',
            1 => 'Votre abonnement expire demain',
            default => 'Votre abonnement a expiré',
        };
    }

    public function toMail(object $notifiable): MailMessage
    {
        $message = (new MailMessage)->subject($this->title())->greeting('Bonjour,');

        $message = match ($this->daysRemaining) {
            3 => $message->line("L'abonnement ServiceFlow de « {$this->organization->name} » expire dans 3 jours."),
            1 => $message->line("L'abonnement ServiceFlow de « {$this->organization->name} » expire demain."),
            default => $message->line("L'abonnement ServiceFlow de « {$this->organization->name} » a expiré."),
        };

        return $message
            ->line('Prolongez-le dès maintenant pour conserver un accès ininterrompu — vos clients, missions, factures et toutes vos autres données restent en sécurité dans tous les cas.')
            ->action('Prolonger mon abonnement', route('billing.index'));
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => $this->title(),
            'body' => "\"{$this->organization->name}\"",
            'url' => route('billing.index'),
        ];
    }
}
