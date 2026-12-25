<?php

namespace App\Notifications;

use App\Models\Invoice;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use NotificationChannels\WebPush\WebPushChannel;
use NotificationChannels\WebPush\WebPushMessage;

/**
 * Lot 8c (2026-12-25) : le client est notifié que sa preuve de paiement a été refusée, avec le
 * motif — la facture est redevenue "à payer", il peut soumettre une nouvelle preuve.
 */
class PaymentProofDeclinedNotification extends Notification
{
    use Queueable;

    public function __construct(
        private readonly Invoice $invoice,
        private readonly string $reason,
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

    public function toWebPush(object $notifiable, self $notification): WebPushMessage
    {
        return (new WebPushMessage)
            ->title('Payment proof declined')
            ->body("Your payment proof for invoice {$this->invoice->invoice_number} was declined: {$this->reason}")
            ->data(['url' => route('client.invoices.index')]);
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('About your payment proof')
            ->greeting('Hello,')
            ->line("Your payment proof for invoice {$this->invoice->invoice_number} could not be confirmed.")
            ->line("Reason: {$this->reason}")
            ->line('Please contact us or submit a new proof if you believe this is a mistake.')
            ->action('View your invoices', route('client.invoices.index'));
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'Payment proof declined',
            'body' => "Your payment proof for invoice {$this->invoice->invoice_number} was declined: {$this->reason}",
            'url' => route('client.invoices.index'),
        ];
    }
}
