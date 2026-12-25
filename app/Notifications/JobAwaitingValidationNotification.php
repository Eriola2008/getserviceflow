<?php

namespace App\Notifications;

use App\Models\Appointment;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use NotificationChannels\WebPush\WebPushChannel;
use NotificationChannels\WebPush\WebPushMessage;

/**
 * Lot 6 (2026-12-25) : owner/manager n'avaient jusqu'ici AUCUNE notification quand une mission
 * passe en attente de validation (`CompleteAppointment`, Lot 1) — seul le badge du tableau de
 * bord le signalait, rien ne les alertait activement. Jamais envoyée au client (il ne sait jamais
 * qu'une mission est `awaiting_validation`, voir `clientDisplayStatus()` côté frontend).
 */
class JobAwaitingValidationNotification extends Notification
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

    private function body(): string
    {
        return "\"{$this->appointment->title}\" is marked as done and waiting for your validation.";
    }

    public function toWebPush(object $notifiable, self $notification): WebPushMessage
    {
        return (new WebPushMessage)
            ->title('Job awaiting validation')
            ->body($this->body())
            ->data(['url' => route('appointments.edit', $this->appointment)]);
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('A job is waiting for your validation')
            ->greeting('Hello,')
            ->line($this->body())
            ->action('Review the job', route('appointments.edit', $this->appointment));
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'Job awaiting validation',
            'body' => $this->body(),
            'url' => route('appointments.edit', $this->appointment),
        ];
    }
}
