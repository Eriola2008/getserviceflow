<?php

namespace App\Actions\Invoices;

use App\Actions\Invoices\Concerns\TransitionsInvoiceStatus;
use App\Enums\InvoiceStatus;
use App\Models\Invoice;
use App\Models\User;

class CancelInvoice
{
    use TransitionsInvoiceStatus;

    public function handle(Invoice $invoice, User $actor): Invoice
    {
        return $this->applyTransition($invoice, InvoiceStatus::Cancelled, $actor, 'invoice.cancelled', 'cancelled');
    }
}
