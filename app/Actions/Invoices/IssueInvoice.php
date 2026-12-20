<?php

namespace App\Actions\Invoices;

use App\Enums\InvoiceStatus;
use App\Exceptions\Invoices\InvalidInvoiceTransitionException;
use App\Models\ActivityLog;
use App\Models\DocumentSequence;
use App\Models\Invoice;
use App\Models\Organization;
use App\Models\User;
use Illuminate\Support\Facades\DB;

/**
 * 06_BUSINESS_LOGIC.md §10.3 : le numéro définitif n'est attribué qu'à l'émission, jamais à la
 * création du brouillon. Numérotation par organisation ET par année civile
 * (`document_sequences`, `UNIQUE(organization_id, document_type, year)`).
 *
 * Stratégie de verrouillage identique à `CreateCustomer` (Phase 4) : verrouiller la ligne
 * `organizations` en premier sérialise toute émission concurrente pour cette organisation, avant
 * de lire/incrémenter `document_sequences` — jamais un verrou sur un agrégat `COUNT(*)`.
 */
class IssueInvoice
{
    public function handle(Invoice $invoice, User $actor): Invoice
    {
        return DB::transaction(function () use ($invoice, $actor) {
            Organization::query()->whereKey($invoice->organization_id)->lockForUpdate()->firstOrFail();

            /** @var Invoice $locked */
            $locked = Invoice::query()->whereKey($invoice->id)->lockForUpdate()->firstOrFail();

            if (! $locked->status->canTransitionTo(InvoiceStatus::Issued)) {
                throw new InvalidInvoiceTransitionException($locked->status, InvoiceStatus::Issued);
            }

            $year = (int) now()->year;

            $sequence = DocumentSequence::firstOrCreate(
                ['document_type' => 'invoice', 'year' => $year],
                ['current_number' => 0],
            );
            $sequence->increment('current_number');

            $locked->update([
                'status' => InvoiceStatus::Issued,
                'invoice_number' => sprintf('FACT-%d-%04d', $year, $sequence->current_number),
                'issue_date' => now()->toDateString(),
                'issued_at' => now(),
            ]);

            ActivityLog::create([
                'organization_id' => $locked->organization_id,
                'user_id' => $actor->id,
                'action' => 'invoice.issued',
                'subject_type' => Invoice::class,
                'subject_id' => $locked->id,
                'description' => "Facture {$locked->invoice_number} émise par {$actor->name}",
            ]);

            return $locked->fresh();
        });
    }
}
