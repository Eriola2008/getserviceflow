<?php

namespace App\Notifications;

use App\Models\Appointment;
use App\Models\Customer;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use NotificationChannels\WebPush\WebPushChannel;
use NotificationChannels\WebPush\WebPushMessage;

/**
 * AJOUT 2 C (2026-12-25) : envoyée au client ET au membre d'équipe qui a proposé l'ajustement dès
 * qu'owner/manager approuve (éventuellement en corrigeant le montant) — avant que le travail ne
 * démarre, jamais après. `via()` adapté au notifiable (client potentiellement sans e-mail, membre
 * d'équipe toujours avec un compte `User`).
 */
class PriceAdjustmentApprovedNotification extends Notification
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

    private function route(object $notifiable): string
    {
        return $notifiable instanceof Customer
            ? route('client.appointments.show', $this->appointment)
            : route('appointments.edit', $this->appointment);
    }

    private function body(): string
    {
        return "The price for \"{$this->appointment->title}\" was adjusted to {$this->appointment->unit_price} {$this->appointment->currency}.";
    }

    public function toWebPush(object $notifiable, self $notification): WebPushMessage
    {
        return (new WebPushMessage)
            ->title('Price adjustment approved')
            ->body($this->body())
            ->data(['url' => $this->route($notifiable)]);
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Price adjustment approved')
            ->greeting('Hello,')
            ->line($this->body())
            ->action('View the job', $this->route($notifiable));
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'Price adjustment approved',
            'body' => $this->body(),
            'url' => $this->route($notifiable),
        ];
    }
}
