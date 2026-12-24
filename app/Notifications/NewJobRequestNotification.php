<?php

namespace App\Notifications;

use App\Models\AppointmentRequest;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use NotificationChannels\WebPush\WebPushChannel;
use NotificationChannels\WebPush\WebPushMessage;

class NewJobRequestNotification extends Notification
{
    use Queueable;

    public function __construct(private readonly AppointmentRequest $request) {}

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
            ->title('New job request')
            ->body("{$this->request->customer?->name} requested \"{$this->request->service?->name}\".")
            ->data(['url' => route('appointment-requests.index')]);
    }

    public function toMail(object $notifiable): MailMessage
    {
        $when = $this->request->requested_start_at->format('M j, Y \a\t g:i A');

        return (new MailMessage)
            ->subject('New job request')
            ->greeting('Hello,')
            ->line("{$this->request->customer?->name} requested a new job: \"{$this->request->service?->name}\", preferred for {$when}.")
            ->action('Review the request', route('appointment-requests.index'));
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'New job request',
            'body' => "{$this->request->customer?->name} requested \"{$this->request->service?->name}\".",
            'url' => route('appointment-requests.index'),
        ];
    }
}
