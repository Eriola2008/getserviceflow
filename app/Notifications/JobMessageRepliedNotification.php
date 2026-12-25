<?php

namespace App\Notifications;

use App\Models\AppointmentMessage;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use NotificationChannels\WebPush\WebPushChannel;
use NotificationChannels\WebPush\WebPushMessage;

/**
 * Correctif de précision (2026-12-25) : le client pouvait écrire sur une mission
 * (`JobMessageReceivedNotification`, vers owner/manager) mais n'avait jusqu'ici aucun moyen
 * d'être notifié d'une réponse — l'équipe n'avait même pas d'interface pour répondre. `mail`
 * seulement si le client a un e-mail renseigné, même garde que `JobCompletedNotification`.
 */
class JobMessageRepliedNotification extends Notification
{
    use Queueable;

    public function __construct(private readonly AppointmentMessage $message) {}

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

    private function body(): string
    {
        $appointment = $this->message->appointment;

        return "{$this->message->author_name} replied about \"{$appointment->title}\": \"{$this->message->body}\"";
    }

    public function toWebPush(object $notifiable, self $notification): WebPushMessage
    {
        return (new WebPushMessage)
            ->title('New reply from the team')
            ->body($this->body())
            ->data(['url' => route('client.appointments.show', $this->message->appointment_id)]);
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('The team replied to your message')
            ->greeting('Hello,')
            ->line($this->body())
            ->action('View the job', route('client.appointments.show', $this->message->appointment_id));
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'New reply from the team',
            'body' => $this->body(),
            'url' => route('client.appointments.show', $this->message->appointment_id),
        ];
    }
}
