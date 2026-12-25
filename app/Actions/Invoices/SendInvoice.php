<?php

namespace App\Actions\Invoices;

use App\Actions\Invoices\Concerns\TransitionsInvoiceStatus;
use App\Enums\InvoiceStatus;
use App\Models\Invoice;
use App\Models\User;

/**
 * Le client est déjà notifié à l'émission (Lot 8a, 2026-12-25 — voir `IssueInvoice`, le moment
 * où la facture devient réellement visible dans son portail). `SendInvoice` ne renvoie plus de
 * notification ici : ce serait un second avis pour la même facture, jamais voulu — ce statut ne
 * fait plus qu'enregistrer qu'elle a été transmise par un canal externe (papier, e-mail manuel).
 */
class SendInvoice
{
    use TransitionsInvoiceStatus;

    public function handle(Invoice $invoice, User $actor): Invoice
    {
        return $this->applyTransition(
            $invoice,
            InvoiceStatus::Sent,
            $actor,
            'invoice.sent',
            'sent',
            ['sent_at' => now()],
        );
    }
}
