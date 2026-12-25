<?php

namespace App\Notifications;

use App\Models\Appointment;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use NotificationChannels\WebPush\WebPushChannel;
use NotificationChannels\WebPush\WebPushMessage;

/**
 * Envoyée au CLIENT quand un owner/manager VALIDE la mission (`ValidateAppointment::handle()`,
 * Lot 1, 2026-12-25) — jamais quand l'employé la marque simplement terminée
 * (`CompleteAppointment`, qui ne fait que passer la mission en `awaiting_validation`). `mail`
 * seulement si le client a un e-mail renseigné, `via()` l'exclut lui-même dans ce cas.
 */
class JobCompletedNotification extends Notification
{
    use Queueable;

    public function __construct(private readonly Appointment $appointment) {}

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
            ->title('Job completed')
            ->body("Your job \"{$this->appointment->title}\" has been completed.")
            ->data(['url' => route('client.appointments.show', $this->appointment)]);
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Your job is complete')
            ->greeting('Hello,')
            ->line("Your job \"{$this->appointment->title}\" has been completed.")
            ->line('Thank you for your business. Please contact us directly if you have any questions.');
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'Job completed',
            'body' => "Your job \"{$this->appointment->title}\" has been completed.",
            'url' => route('client.appointments.show', $this->appointment),
        ];
    }
}
