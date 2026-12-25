<?php

namespace App\Notifications;

use App\Models\AppointmentRequest;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use NotificationChannels\WebPush\WebPushChannel;
use NotificationChannels\WebPush\WebPushMessage;

class JobRequestDeclinedNotification extends Notification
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

    private function label(): string
    {
        return $this->request->service?->name ?? $this->request->title;
    }

    public function toWebPush(object $notifiable, self $notification): WebPushMessage
    {
        return (new WebPushMessage)
            ->title('Job request declined')
            ->body("Your request for \"{$this->label()}\" was declined.");
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('About your job request')
            ->greeting('Hello,')
            ->line("Your request for \"{$this->label()}\" could not be scheduled this time.")
            ->line('Please contact us directly if you have any questions.');
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'Job request declined',
            'body' => "Your request for \"{$this->label()}\" was declined.",
            'url' => null,
        ];
    }
}
