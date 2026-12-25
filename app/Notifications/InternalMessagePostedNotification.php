<?php

namespace App\Notifications;

use App\Models\AppointmentInternalMessage;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;
use NotificationChannels\WebPush\WebPushChannel;
use NotificationChannels\WebPush\WebPushMessage;

/**
 * Lot 5 (2026-12-25) : notifie le reste de l'équipe assignée (jamais l'auteur du message
 * lui-même) qu'un nouveau message/note vocale interne a été posté sur une mission — jamais
 * envoyée au client, ce fil lui étant entièrement invisible.
 */
class InternalMessagePostedNotification extends Notification
{
    use Queueable;

    public function __construct(private readonly AppointmentInternalMessage $message) {}

    /**
     * @return array<int, string|class-string>
     */
    public function via(object $notifiable): array
    {
        return ['database', WebPushChannel::class];
    }

    private function body(): string
    {
        $appointment = $this->message->appointment;
        $kind = $this->message->hasVoiceNote() ? 'a voice note' : 'a message';

        return "{$this->message->author_name} left {$kind} on \"{$appointment->title}\".";
    }

    public function toWebPush(object $notifiable, self $notification): WebPushMessage
    {
        return (new WebPushMessage)
            ->title('New internal message')
            ->body($this->body())
            ->data(['url' => route('appointments.edit', $this->message->appointment_id)]);
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'New internal message',
            'body' => $this->body(),
            'url' => route('appointments.edit', $this->message->appointment_id),
        ];
    }
}
