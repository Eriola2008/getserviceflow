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

    /**
     * Lot 2 (rework, 2026-12-25) : `service`/`requested_start_at` sont désormais tous les deux
     * nullable (plus de catalogue imposé, date "dès que possible" acceptée) — toujours un
     * repli honnête, jamais un crash ni une chaîne vide affichant des guillemets vides.
     */
    private function requestedLabel(): string
    {
        return $this->request->service?->name ?? $this->request->title;
    }

    private function whenLabel(): string
    {
        return $this->request->requested_start_at?->format('M j, Y \a\t g:i A') ?? 'as soon as possible';
    }

    public function toWebPush(object $notifiable, self $notification): WebPushMessage
    {
        return (new WebPushMessage)
            ->title('New job request')
            ->body("{$this->request->customer?->name} requested \"{$this->requestedLabel()}\".")
            ->data(['url' => route('appointment-requests.index')]);
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('New job request')
            ->greeting('Hello,')
            ->line("{$this->request->customer?->name} requested a new job: \"{$this->requestedLabel()}\", preferred for {$this->whenLabel()}.")
            ->action('Review the request', route('appointment-requests.index'));
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'New job request',
            'body' => "{$this->request->customer?->name} requested \"{$this->requestedLabel()}\".",
            'url' => route('appointment-requests.index'),
        ];
    }
}
