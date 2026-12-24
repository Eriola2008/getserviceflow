<?php

namespace App\Actions\Invoices;

use App\Models\ActivityLog;
use App\Models\Invoice;
use App\Models\User;

/**
 * Suppression douce (`SoftDeletes`) réservée à une facture `draft` (`InvoicePolicy::delete`,
 * 06_BUSINESS_LOGIC.md §10.3 : « une facture émise ne doit pas pouvoir être supprimée comme un
 * simple brouillon »).
 */
class DeleteInvoice
{
    public function handle(Invoice $invoice, User $actor): void
    {
        ActivityLog::create([
            'organization_id' => $invoice->organization_id,
            'user_id' => $actor->id,
            'action' => 'invoice.deleted',
            'subject_type' => Invoice::class,
            'subject_id' => $invoice->id,
            'description' => "Brouillon de facture supprimé par {$actor->name}",
        ]);

        $invoice->delete();
    }
}
