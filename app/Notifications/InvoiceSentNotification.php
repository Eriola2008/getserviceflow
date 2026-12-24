<?php

namespace App\Notifications;

use App\Models\Invoice;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Envoyée au CLIENT (jamais à un membre de l'organisation) quand une facture passe au statut
 * `sent` (`SendInvoice::handle()`, après le commit de la transaction) — jamais si le client n'a
 * pas d'e-mail renseigné (`customers.email` est nullable), l'appelant doit le vérifier avant
 * d'instancier cette notification. Résume la facture directement dans le corps du message
 * (numéro, échéance, total, lignes) : ServiceFlow n'a pas encore de page/PDF facture public
 * consultable par un client anonyme (hors périmètre V1), jamais un lien prétendant exister.
 */
class InvoiceSentNotification extends Notification
{
    use Queueable;

    public function __construct(private readonly Invoice $invoice) {}

    /**
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $organization = $this->invoice->organization;

        $message = (new MailMessage)
            ->subject("Facture {$this->invoice->invoice_number} de {$organization?->name}")
            ->greeting('Bonjour,')
            ->line("Voici la facture {$this->invoice->invoice_number} de {$organization?->name}.");

        foreach ($this->invoice->items as $item) {
            $message->line("- {$item->description} : {$item->quantity} x {$this->formatAmount($item->unit_price)} = {$this->formatAmount($item->line_total)}");
        }

        $message->line("Total dû : {$this->formatAmount($this->invoice->total_amount)}");

        if ($this->invoice->due_date !== null) {
            $message->line('Date d\'échéance : '.$this->invoice->due_date->locale('fr')->isoFormat('D MMMM YYYY'));
        }

        return $message->line('Contactez-nous directement si vous avez des questions concernant cette facture.');
    }

    private function formatAmount(string $amount): string
    {
        return number_format((float) $amount, 2).' '.$this->invoice->currency;
    }
}
