<?php

namespace App\Actions\Invoices;

use App\Actions\Invoices\Concerns\TransitionsInvoiceStatus;
use App\Enums\InvoiceStatus;
use App\Models\Invoice;
use App\Models\User;
use App\Notifications\InvoiceSentNotification;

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
            'sent',
            ['sent_at' => now()],
        );

        // Envoyé APRÈS le commit de la transaction, jamais depuis l'intérieur de
        // `applyTransition()` — même principe que `ConfirmAppointment`/`ProcessPaddleWebhookEvent`.
        // Notifie le vrai modèle `Customer` (jamais une route anonyme) pour que
        // `database`/`webpush` fonctionnent même sans e-mail — `via()` exclut `mail` lui-même
        // dans ce cas.
        $sent->customer?->notify(new InvoiceSentNotification($sent->load('items')));

        return $sent;
    }
}
