<?php

namespace App\Notifications;

use App\Models\Invoice;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use NotificationChannels\WebPush\WebPushChannel;
use NotificationChannels\WebPush\WebPushMessage;

/**
 * Envoyée au CLIENT (jamais à un membre de l'organisation) quand une facture passe au statut
 * `sent` (`SendInvoice::handle()`, après le commit de la transaction). `mail` seulement si le
 * client a un e-mail renseigné (`customers.email` est nullable) — `via()` l'exclut lui-même dans
 * ce cas, `database`/`webpush` restent envoyés. Résume la facture directement dans le corps du
 * message (numéro, échéance, total, lignes) : ServiceFlow n'a pas encore de page/PDF facture
 * public consultable par un client anonyme (hors périmètre V1), jamais un lien prétendant
 * exister — `database`/`webpush` pointent vers la liste des factures du portail, pas une facture
 * précise.
 */
class InvoiceSentNotification extends Notification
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
            ->title('New invoice')
            ->body("Invoice {$this->invoice->invoice_number}: {$this->formatAmount($this->invoice->total_amount)} due.")
            ->data(['url' => route('client.invoices.index')]);
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'New invoice',
            'body' => "Invoice {$this->invoice->invoice_number}: {$this->formatAmount($this->invoice->total_amount)} due.",
            'url' => route('client.invoices.index'),
        ];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $organization = $this->invoice->organization;

        $message = (new MailMessage)
            ->subject("Invoice {$this->invoice->invoice_number} from {$organization?->name}")
            ->greeting('Hello,')
            ->line("Here is invoice {$this->invoice->invoice_number} from {$organization?->name}.");

        foreach ($this->invoice->items as $item) {
            $message->line("- {$item->description}: {$item->quantity} x {$this->formatAmount($item->unit_price)} = {$this->formatAmount($item->line_total)}");
        }

        $message->line("Total due: {$this->formatAmount($this->invoice->total_amount)}");

        if ($this->invoice->due_date !== null) {
            $message->line('Due date: '.$this->invoice->due_date->isoFormat('MMMM D, YYYY'));
        }

        return $message->line('Please contact us directly if you have any questions about this invoice.');
    }

    private function formatAmount(string $amount): string
    {
        return number_format((float) $amount, 2).' '.$this->invoice->currency;
    }
}
