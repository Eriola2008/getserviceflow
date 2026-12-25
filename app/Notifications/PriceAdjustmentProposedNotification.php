<?php

namespace App\Notifications;

use App\Models\Appointment;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use NotificationChannels\WebPush\WebPushChannel;
use NotificationChannels\WebPush\WebPushMessage;

/**
 * AJOUT 2 C (2026-12-25) : envoyée à owner/manager dès qu'un employé sur place propose un nouveau
 * prix — visible et validable immédiatement (`AppointmentPolicy::reviewPriceAdjustment()`).
 */
class PriceAdjustmentProposedNotification extends Notification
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
            ->title('New price proposed on site')
            ->body("A new price was proposed for \"{$this->appointment->title}\" — review before the job starts.")
            ->data(['url' => route('appointments.edit', $this->appointment)]);
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('A team member proposed a new price')
            ->greeting('Hello,')
            ->line("A new price was proposed for the job \"{$this->appointment->title}\" — the team member found the real work differs from the request.")
            ->line('Nothing starts until you approve or correct it.')
            ->action('Review the proposal', route('appointments.edit', $this->appointment));
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'New price proposed on site',
            'body' => "A new price was proposed for \"{$this->appointment->title}\" — review before the job starts.",
            'url' => route('appointments.edit', $this->appointment),
        ];
    }
}
