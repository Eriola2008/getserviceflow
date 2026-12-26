<?php

namespace App\Notifications;

use App\Models\Organization;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use NotificationChannels\WebPush\WebPushChannel;
use NotificationChannels\WebPush\WebPushMessage;

/**
 * Auto-inscription client + choix d'entreprise (2026-12-26) : le client peut maintenant demander
 * des services, recevoir des factures et discuter avec cette organisation — `EnsureCustomerJoin
 * Accepted` ne le bloque plus dès que `join_status` passe à `accepted`.
 */
class ClientJoinRequestAcceptedNotification extends Notification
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
            ->title('Request accepted')
            ->body("{$this->organization->name} accepted your request — you can now request a service.")
            ->data(['url' => route('client.dashboard')]);
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject("{$this->organization->name} accepted your request")
            ->greeting("Hi {$notifiable->name},")
            ->line("Good news — \"{$this->organization->name}\" accepted your request.")
            ->line('You can now request a service, receive invoices, pay, and message them directly.')
            ->action('Open your account', route('client.dashboard'));
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'Request accepted',
            'body' => "{$this->organization->name} accepted your request — you can now request a service.",
            'url' => route('client.dashboard'),
        ];
    }
}
