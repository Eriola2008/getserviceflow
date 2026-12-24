<?php

namespace App\Notifications;

use App\Models\AppointmentRequest;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use NotificationChannels\WebPush\WebPushChannel;
use NotificationChannels\WebPush\WebPushMessage;

/**
 * Lot 2 (rework, 2026-12-25) : owner/manager notifiés de la réponse du client à leur offre de
 * prix — accepté (la mission vient d'être créée) ou refusé.
 */
class JobOfferRespondedNotification extends Notification
{
    use Queueable;

    public function __construct(
        private readonly AppointmentRequest $request,
        private readonly bool $accepted,
    ) {}

    /**
     * @return array<int, string|class-string>
     */
    public function via(object $notifiable): array
    {
        return ['mail', 'database', WebPushChannel::class];
    }

    private function label(): string
    {
        return $this->request->service?->name ?? $this->request->title;
    }

    private function title(): string
    {
        return $this->accepted ? 'Price offer accepted' : 'Price offer declined';
    }

    private function body(): string
    {
        $customerName = $this->request->customer?->name;

        return $this->accepted
            ? "{$customerName} accepted your price offer for \"{$this->label()}\" — the job is now scheduled."
            : "{$customerName} declined your price offer for \"{$this->label()}\".";
    }

    public function toWebPush(object $notifiable, self $notification): WebPushMessage
    {
        return (new WebPushMessage)
            ->title($this->title())
            ->body($this->body())
            ->data(['url' => route('appointment-requests.index')]);
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject($this->title())
            ->greeting('Hello,')
            ->line($this->body())
            ->action('View requests', route('appointment-requests.index'));
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => $this->title(),
            'body' => $this->body(),
            'url' => route('appointment-requests.index'),
        ];
    }
}
