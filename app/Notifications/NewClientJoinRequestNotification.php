<?php

namespace App\Notifications;

use App\Models\Customer;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use NotificationChannels\WebPush\WebPushChannel;
use NotificationChannels\WebPush\WebPushMessage;

/**
 * Auto-inscription client + choix d'entreprise (2026-12-26) : un client vient de créer son
 * propre compte et a choisi cette organisation — envoyée aux owners/managers via
 * `Organization::notifyOwnersAndManagers()`, jamais aux employés (même portée que
 * `NewJobRequestNotification`).
 */
class NewClientJoinRequestNotification extends Notification
{
    use Queueable;

    public function __construct(private readonly Customer $customer) {}

    /**
     * @return array<int, string|class-string>
     */
    public function via(object $notifiable): array
    {
        return ['mail', 'database', WebPushChannel::class];
    }

    public function toWebPush(object $notifiable, self $notification): WebPushMessage
    {
        return (new WebPushMessage)
            ->title('New client request')
            ->body("{$this->customer->name} wants to join your organization.")
            ->data(['url' => route('customers.index')]);
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('New client request')
            ->greeting('Hello,')
            ->line("{$this->customer->name} ({$this->customer->email}) created an account and asked to become one of your customers.")
            ->line('Accept to let them request services, receive invoices and message your team — or decline if this isn\'t one of your clients.')
            ->action('Review the request', route('customers.index'));
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'New client request',
            'body' => "{$this->customer->name} wants to join your organization.",
            'url' => route('customers.index'),
        ];
    }
}
