<?php

namespace App\Notifications;

use App\Models\Organization;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use NotificationChannels\WebPush\WebPushChannel;
use NotificationChannels\WebPush\WebPushMessage;

/**
 * Auto-inscription client + choix d'entreprise (2026-12-26) : confirmation envoyée au client
 * lui-même juste après avoir envoyé sa demande — il vient de créer son compte à l'instant, un
 * e-mail de confirmation réel est donc dû ici, pas seulement un affichage en place.
 */
class ClientJoinRequestSubmittedNotification extends Notification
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
            ->title('Request sent')
            ->body("Your request to join {$this->organization->name} has been sent.")
            ->data(['url' => route('client.dashboard')]);
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject("Your request to join {$this->organization->name}")
            ->greeting("Hi {$notifiable->name},")
            ->line("Your ServiceFlow client account is ready, and we've sent your request to join \"{$this->organization->name}\".")
            ->line("You'll be notified as soon as they respond. You can't request services until they accept.")
            ->action('Check your request', route('client.dashboard'));
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'Request sent',
            'body' => "Your request to join {$this->organization->name} has been sent.",
            'url' => route('client.dashboard'),
        ];
    }
}
