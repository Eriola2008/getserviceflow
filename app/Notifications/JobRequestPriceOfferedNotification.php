<?php

namespace App\Notifications;

use App\Models\AppointmentRequest;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use NotificationChannels\WebPush\WebPushChannel;
use NotificationChannels\WebPush\WebPushMessage;

/**
 * Lot 2 (rework, 2026-12-25) : le client est notifié qu'un owner/manager a répondu à sa demande
 * avec un prix ferme — il doit l'accepter ou le refuser (un seul tour, jamais de négociation).
 * Aucun employé n'est encore envoyé tant qu'il n'a pas répondu.
 */
class JobRequestPriceOfferedNotification extends Notification
{
    use Queueable;

    public function __construct(private readonly AppointmentRequest $request) {}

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

    private function label(): string
    {
        return $this->request->service?->name ?? $this->request->title;
    }

    public function toWebPush(object $notifiable, self $notification): WebPushMessage
    {
        return (new WebPushMessage)
            ->title('Price offer for your request')
            ->body("We've sent you a firm price for \"{$this->label()}\" — please accept or decline.")
            ->data(['url' => route('client.appointments.index')]);
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('A price offer is waiting for your answer')
            ->greeting('Hello,')
            ->line("We've reviewed your request for \"{$this->label()}\" and sent you a firm price.")
            ->line('Please accept or decline it from your account — nothing is scheduled until you do.')
            ->action('Review the offer', route('client.appointments.index'));
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'Price offer for your request',
            'body' => "We've sent you a firm price for \"{$this->label()}\" — please accept or decline.",
            'url' => route('client.appointments.index'),
        ];
    }
}
