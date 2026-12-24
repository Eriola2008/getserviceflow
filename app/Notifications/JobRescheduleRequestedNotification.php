<?php

namespace App\Notifications;

use App\Models\Appointment;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use NotificationChannels\WebPush\WebPushChannel;
use NotificationChannels\WebPush\WebPushMessage;

class JobRescheduleRequestedNotification extends Notification
{
    use Queueable;

    public function __construct(
        private readonly Appointment $appointment,
        private readonly ?string $reason,
    ) {}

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
            ->title('Reschedule requested')
            ->body("{$this->appointment->customer?->name} asked to reschedule \"{$this->appointment->title}\".")
            ->data(['url' => route('appointments.edit', $this->appointment)]);
    }

    public function toMail(object $notifiable): MailMessage
    {
        $message = (new MailMessage)
            ->subject('A customer requested to reschedule a job')
            ->greeting('Hello,')
            ->line("{$this->appointment->customer?->name} requested to reschedule the job \"{$this->appointment->title}\".");

        if ($this->reason !== null) {
            $message->line("Reason: {$this->reason}");
        }

        return $message->action('Review the job', route('appointments.edit', $this->appointment));
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'Reschedule requested',
            'body' => "{$this->appointment->customer?->name} asked to reschedule \"{$this->appointment->title}\".",
            'url' => route('appointments.edit', $this->appointment),
        ];
    }
}
