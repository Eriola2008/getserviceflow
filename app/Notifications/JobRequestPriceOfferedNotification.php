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

    /**
     * `$isRevision` (retour terrain, 2026-12-26) : distingue une offre modifiée d'une première
     * offre — le client avait peut-être déjà vu l'ancien prix, le message doit le dire clairement
     * plutôt que de répéter "we've sent you a price" comme si c'était la première fois.
     */
    public function __construct(
        private readonly AppointmentRequest $request,
        private readonly bool $isRevision = false,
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

    private function label(): string
    {
        return $this->request->service?->name ?? $this->request->title;
    }

    private function title(): string
    {
        return $this->isRevision ? 'Updated price offer' : 'Price offer for your request';
    }

    private function body(): string
    {
        return $this->isRevision
            ? "We've updated the price for \"{$this->label()}\" — please review and accept or decline."
            : "We've sent you a firm price for \"{$this->label()}\" — please accept or decline.";
    }

    public function toWebPush(object $notifiable, self $notification): WebPushMessage
    {
        return (new WebPushMessage)
            ->title($this->title())
            ->body($this->body())
            ->data(['url' => route('client.appointments.index')]);
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject($this->isRevision ? 'Your price offer has been updated' : 'A price offer is waiting for your answer')
            ->greeting('Hello,')
            ->line($this->isRevision
                ? "We've updated the price for your request \"{$this->label()}\"."
                : "We've reviewed your request for \"{$this->label()}\" and sent you a firm price.")
            ->line('Please accept or decline it from your account — nothing is scheduled until you do.')
            ->action('Review the offer', route('client.appointments.index'));
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => $this->title(),
            'body' => $this->body(),
            'url' => route('client.appointments.index'),
        ];
    }
}
