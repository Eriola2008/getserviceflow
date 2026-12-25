<?php

namespace App\Notifications;

use App\Models\PaymentProof;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use NotificationChannels\WebPush\WebPushChannel;
use NotificationChannels\WebPush\WebPushMessage;

/**
 * Lot 8c (2026-12-25) : owner/manager notifiés dès qu'une preuve de paiement (client ou "espèces
 * reçues" employé) est soumise — ils doivent l'examiner avant que quoi que ce soit ne soit payé.
 */
class PaymentProofSubmittedNotification extends Notification
{
    use Queueable;

    public function __construct(private readonly PaymentProof $proof) {}

    /**
     * @return array<int, string|class-string>
     */
    public function via(object $notifiable): array
    {
        return ['mail', 'database', WebPushChannel::class];
    }

    private function submitterName(): string
    {
        return $this->proof->submittedByCustomer?->name
            ?? $this->proof->submittedByMember?->user?->name
            ?? 'Someone';
    }

    public function toWebPush(object $notifiable, self $notification): WebPushMessage
    {
        return (new WebPushMessage)
            ->title('Payment proof to review')
            ->body("{$this->submitterName()} submitted a payment proof for invoice {$this->proof->invoice->invoice_number}.")
            ->data(['url' => route('invoices.edit', $this->proof->invoice_id)]);
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('A payment proof needs your review')
            ->greeting('Hello,')
            ->line("{$this->submitterName()} submitted a payment proof for invoice {$this->proof->invoice->invoice_number}.")
            ->action('Review the proof', route('invoices.edit', $this->proof->invoice_id));
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'Payment proof to review',
            'body' => "{$this->submitterName()} submitted a payment proof for invoice {$this->proof->invoice->invoice_number}.",
            'url' => route('invoices.edit', $this->proof->invoice_id),
        ];
    }
}
