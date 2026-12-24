<?php

namespace App\Notifications;

use App\Models\AppointmentMessage;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use NotificationChannels\WebPush\WebPushChannel;
use NotificationChannels\WebPush\WebPushMessage;

class JobMessageReceivedNotification extends Notification
{
    use Queueable;

    public function __construct(private readonly AppointmentMessage $message) {}

    /**
     * @return array<int, string|class-string>
     */
    public function via(object $notifiable): array
    {
        return ['mail', 'database', WebPushChannel::class];
    }

    public function toWebPush(object $notifiable, self $notification): WebPushMessage
    {
        $appointment = $this->message->appointment;

        return (new WebPushMessage)
            ->title('New message')
            ->body("{$this->message->author_name}: {$this->message->body}")
            ->data(['url' => route('appointments.edit', $appointment)]);
    }

    public function toMail(object $notifiable): MailMessage
    {
        $appointment = $this->message->appointment;

        return (new MailMessage)
            ->subject('New message about a job')
            ->greeting('Hello,')
            ->line("{$this->message->author_name} sent a message about \"{$appointment->title}\":")
            ->line("\"{$this->message->body}\"")
            ->action('Reply', route('appointments.edit', $appointment));
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        $appointment = $this->message->appointment;

        return [
            'title' => 'New message',
            'body' => "{$this->message->author_name}: {$this->message->body}",
            'url' => route('appointments.edit', $appointment),
        ];
    }
}
