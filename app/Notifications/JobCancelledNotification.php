<?php

namespace App\Notifications;

use App\Models\Appointment;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use NotificationChannels\WebPush\WebPushChannel;
use NotificationChannels\WebPush\WebPushMessage;

/**
 * Envoyée au CLIENT quand l'OWNER annule son job (`CancelAppointment::handle()`, après le commit
 * de la transaction) — distincte de `JobCancellationRequestedNotification` (client → owner,
 * simple demande). `mail` seulement si le client a un e-mail renseigné, `via()` l'exclut
 * lui-même dans ce cas.
 */
class JobCancelledNotification extends Notification
{
    use Queueable;

    public function __construct(
        private readonly Appointment $appointment,
        private readonly string $reason,
    ) {}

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
            ->title('Job cancelled')
            ->body("Your job \"{$this->appointment->title}\" has been cancelled.")
            ->data(['url' => route('client.appointments.index')]);
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Your job was cancelled')
            ->greeting('Hello,')
            ->line("Your job \"{$this->appointment->title}\" has been cancelled.")
            ->line("Reason: {$this->reason}")
            ->line('Please contact us directly if you have any questions.');
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'Job cancelled',
            'body' => "Your job \"{$this->appointment->title}\" has been cancelled.",
            'url' => route('client.appointments.index'),
        ];
    }
}
