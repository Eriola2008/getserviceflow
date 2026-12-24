<?php

namespace App\Notifications;

use App\Models\Appointment;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use NotificationChannels\WebPush\WebPushChannel;
use NotificationChannels\WebPush\WebPushMessage;

class JobConfirmedByCustomerNotification extends Notification
{
    use Queueable;

    public function __construct(private readonly Appointment $appointment) {}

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
            ->title('Customer confirmed a job')
            ->body("{$this->appointment->customer?->name} confirmed \"{$this->appointment->title}\".")
            ->data(['url' => route('appointments.edit', $this->appointment)]);
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('A customer confirmed their job')
            ->greeting('Hello,')
            ->line("{$this->appointment->customer?->name} confirmed the job \"{$this->appointment->title}\".")
            ->action('View the job', route('appointments.edit', $this->appointment));
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'Customer confirmed a job',
            'body' => "{$this->appointment->customer?->name} confirmed \"{$this->appointment->title}\".",
            'url' => route('appointments.edit', $this->appointment),
        ];
    }
}
