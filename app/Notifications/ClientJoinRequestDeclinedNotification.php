<?php

namespace App\Notifications;

use App\Models\Organization;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use NotificationChannels\WebPush\WebPushChannel;
use NotificationChannels\WebPush\WebPushMessage;

/**
 * Auto-inscription client + choix d'entreprise (2026-12-26) : l'organisation a refusé la demande
 * — le client reste bloqué derrière `EnsureCustomerJoinAccepted` mais peut relancer une demande
 * vers une autre organisation depuis l'écran de statut (voir `client/join-request-status.tsx`).
 */
class ClientJoinRequestDeclinedNotification extends Notification
{
    use Queueable;

    public function __construct(private readonly Organization $organization) {}

    /**
     * @return array<int, string|class-string>
     */
    public function via(object $notifiable): array
    {
        $channels = ['database', WebPushChannel::class];

        if ($notifiable->email !== null) {
            $channels[] = 'mail';
        }

        return $channels;
    }

    public function toWebPush(object $notifiable, self $notification): WebPushMessage
    {
        return (new WebPushMessage)
            ->title('Request declined')
            ->body("{$this->organization->name} declined your request.")
            ->data(['url' => route('client.dashboard')]);
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject("{$this->organization->name} declined your request")
            ->greeting("Hi {$notifiable->name},")
            ->line("\"{$this->organization->name}\" declined your request to become one of their clients.")
            ->line('You can contact them directly for details, or send a request to a different company.')
            ->action('Browse companies', route('client.dashboard'));
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'Request declined',
            'body' => "{$this->organization->name} declined your request.",
            'url' => route('client.dashboard'),
        ];
    }
}
