<?php

namespace App\Notifications;

use App\Models\Appointment;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use NotificationChannels\WebPush\WebPushChannel;
use NotificationChannels\WebPush\WebPushMessage;

/**
 * Envoyée au CLIENT quand l'OWNER déplace son job (`RescheduleAppointment::handle()`) — porte sur
 * le NOUVEAU rendez-vous créé (celui qui a la nouvelle date), jamais l'ancien marqué `cancelled`.
 * `mail` seulement si le client a un e-mail renseigné, `via()` l'exclut lui-même dans ce cas.
 */
class JobRescheduledNotification extends Notification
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

    private function formattedWhen(): string
    {
        $organization = $this->appointment->organization;
        $timezone = $organization?->timezone ?? 'UTC';

        return $this->appointment->scheduled_start_at->copy()->setTimezone($timezone)->isoFormat('dddd, MMMM D, YYYY [at] h:mm A');
    }

    public function toWebPush(object $notifiable, self $notification): WebPushMessage
    {
        return (new WebPushMessage)
            ->title('Job rescheduled')
            ->body("Your job \"{$this->appointment->title}\" is now scheduled for {$this->formattedWhen()}.")
            ->data(['url' => route('client.appointments.show', $this->appointment)]);
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Your job has been rescheduled')
            ->greeting('Hello,')
            ->line("Your job \"{$this->appointment->title}\" has been rescheduled to {$this->formattedWhen()}.")
            ->line('Please contact us directly if this new time does not work for you.');
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'Job rescheduled',
            'body' => "Your job \"{$this->appointment->title}\" is now scheduled for {$this->formattedWhen()}.",
            'url' => route('client.appointments.show', $this->appointment),
        ];
    }
}
