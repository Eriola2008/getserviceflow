<?php

namespace App\Actions\Invoices;

use App\Actions\Invoices\Concerns\CalculatesInvoiceTotals;
use App\Models\ActivityLog;
use App\Models\Invoice;
use App\Models\User;
use Illuminate\Support\Facades\DB;

/**
 * Remplace intégralement les lignes (suppression puis recréation) plutôt qu'une fusion fine —
 * même décision que `UpdateChecklist` (Phase 8). Réservé à une facture `draft`
 * (`InvoicePolicy::update`) : aucune réécriture possible une fois émise.
 */
class UpdateInvoice
{
    use CalculatesInvoiceTotals;

    /**
     * @param  array{customer_id?: int, appointment_id?: int|null, contract_id?: int|null, due_date?: string|null, currency: string, notes?: string|null, items: array<int, array{service_id?: int|null, description: string, quantity: float|string, unit_price: float|string, tax_rate: float|string}>}  $attributes
     */
    public function handle(Invoice $invoice, array $attributes, User $actor): Invoice
    {
        return DB::transaction(function () use ($invoice, $attributes, $actor) {
            $items = array_values($attributes['items']);
            unset($attributes['items']);

            $totals = $this->calculateTotals($items);

            $invoice->update([
                ...$attributes,
                'subtotal' => $totals['subtotal'],
                'tax_amount' => $totals['tax_amount'],
                'total_amount' => $totals['total_amount'],
            ]);

            $invoice->items()->delete();

            foreach ($items as $position => $item) {
                $invoice->items()->create([
                    ...$item,
                    'line_total' => $totals['lines'][$position]['line_total'],
                    'position' => $position,
                ]);
            }

            ActivityLog::create([
                'organization_id' => $invoice->organization_id,
                'user_id' => $actor->id,
                'action' => 'invoice.updated',
                'subject_type' => Invoice::class,
                'subject_id' => $invoice->id,
                'description' => "Brouillon de facture modifié par {$actor->name}",
            ]);

            return $invoice->fresh('items');
        });
    }
}
