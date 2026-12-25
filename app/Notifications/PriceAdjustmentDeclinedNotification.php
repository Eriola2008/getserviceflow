<?php

namespace App\Notifications;

use App\Models\Appointment;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use NotificationChannels\WebPush\WebPushChannel;
use NotificationChannels\WebPush\WebPushMessage;

/**
 * AJOUT 2 C (2026-12-25) : envoyée au membre d'équipe qui a proposé l'ajustement refusé — le prix
 * d'origine reste inchangé, jamais notifié au client (rien n'a changé pour lui).
 */
class PriceAdjustmentDeclinedNotification extends Notification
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

    public function toWebPush(object $notifiable, self $notification): WebPushMessage
    {
        return (new WebPushMessage)
            ->title('Price adjustment declined')
            ->body("Your proposed price for \"{$this->appointment->title}\" was declined: {$this->reason}")
            ->data(['url' => route('appointments.edit', $this->appointment)]);
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Your price proposal was declined')
            ->greeting('Hello,')
            ->line("Your proposed price for the job \"{$this->appointment->title}\" was declined.")
            ->line("Reason: {$this->reason}")
            ->action('View the job', route('appointments.edit', $this->appointment));
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'Price adjustment declined',
            'body' => "Your proposed price for \"{$this->appointment->title}\" was declined: {$this->reason}",
            'url' => route('appointments.edit', $this->appointment),
        ];
    }
}
