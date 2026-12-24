<?php

namespace App\Notifications;

use App\Models\Invoice;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use NotificationChannels\WebPush\WebPushChannel;
use NotificationChannels\WebPush\WebPushMessage;

/**
 * Lot 8c (2026-12-25) : le client est notifié que son paiement a été confirmé — jamais avant
 * qu'un owner/manager n'ait explicitement validé sa preuve (`ValidatePaymentProof`).
 */
class PaymentProofValidatedNotification extends Notification
{
    use Queueable;

    public function __construct(private readonly Invoice $invoice) {}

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
            ->title('Payment confirmed')
            ->body("Your payment for invoice {$this->invoice->invoice_number} has been confirmed.")
            ->data(['url' => route('client.invoices.index')]);
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Your payment has been confirmed')
            ->greeting('Hello,')
            ->line("Your payment for invoice {$this->invoice->invoice_number} has been confirmed. Thank you!")
            ->action('View your invoices', route('client.invoices.index'));
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'Payment confirmed',
            'body' => "Your payment for invoice {$this->invoice->invoice_number} has been confirmed.",
            'url' => route('client.invoices.index'),
        ];
    }
}
