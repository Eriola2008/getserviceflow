<?php

namespace App\Notifications;

use App\Models\Appointment;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use NotificationChannels\WebPush\WebPushChannel;
use NotificationChannels\WebPush\WebPushMessage;

/**
 * Lot 6 (2026-12-25) : l'employé assigné n'avait jusqu'ici AUCUN moyen de savoir qu'owner/manager
 * a renvoyé sa mission pour correction (`RequestAppointmentCorrection`, Lot 1) — il ne l'aurait
 * découvert qu'en rouvrant la mission par hasard.
 */
class JobSentBackForCorrectionNotification extends Notification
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
        return ['mail', 'database', WebPushChannel::class];
    }

    private function body(): string
    {
        return "\"{$this->appointment->title}\" was sent back for correction: {$this->reason}";
    }

    public function toWebPush(object $notifiable, self $notification): WebPushMessage
    {
        return (new WebPushMessage)
            ->title('Job sent back for correction')
            ->body($this->body())
            ->data(['url' => route('appointments.edit', $this->appointment)]);
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('A job needs your attention again')
            ->greeting('Hello,')
            ->line($this->body())
            ->action('View the job', route('appointments.edit', $this->appointment));
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'Job sent back for correction',
            'body' => $this->body(),
            'url' => route('appointments.edit', $this->appointment),
        ];
    }
}
