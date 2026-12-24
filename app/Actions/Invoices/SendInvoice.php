<?php

namespace App\Actions\Invoices;

use App\Actions\Invoices\Concerns\TransitionsInvoiceStatus;
use App\Enums\InvoiceStatus;
use App\Models\Invoice;
use App\Models\User;
use App\Notifications\InvoiceSentNotification;
use Illuminate\Support\Facades\Notification;

class SendInvoice
{
    use TransitionsInvoiceStatus;

    public function handle(Invoice $invoice, User $actor): Invoice
    {
        $sent = $this->applyTransition(
            $invoice,
            InvoiceStatus::Sent,
            $actor,
            'invoice.sent',
            'envoyée',
            ['sent_at' => now()],
        );

        // Envoyé APRÈS le commit de la transaction, jamais depuis l'intérieur de
        // `applyTransition()` — même principe que `ConfirmAppointment`/`ProcessPaddleWebhookEvent`.
        // Jamais envoyé si le client n'a pas d'e-mail renseigné (`customers.email` est nullable).
        if ($sent->customer?->email !== null) {
            Notification::route('mail', $sent->customer->email)
                ->notify(new InvoiceSentNotification($sent->load('items')));
        }

        return $sent;
    }
}
