<?php

namespace App\Actions\Invoices;

use App\Actions\Invoices\Concerns\TransitionsInvoiceStatus;
use App\Enums\InvoiceStatus;
use App\Models\Invoice;
use App\Models\User;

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
            'envoyée',
            ['sent_at' => now()],
        );
    }
}
