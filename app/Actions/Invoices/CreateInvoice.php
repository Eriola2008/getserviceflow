<?php

namespace App\Actions\Invoices;

use App\Actions\Invoices\Concerns\CalculatesInvoiceTotals;
use App\Models\ActivityLog;
use App\Models\Invoice;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class CreateInvoice
{
    use CalculatesInvoiceTotals;

    /**
     * @param  array{customer_id: int, appointment_id?: int|null, contract_id?: int|null, due_date?: string|null, currency: string, notes?: string|null, items: array<int, array{service_id?: int|null, description: string, quantity: float|string, unit_price: float|string, tax_rate: float|string}>}  $attributes
     */
    public function handle(User $user, array $attributes): Invoice
    {
        return DB::transaction(function () use ($user, $attributes) {
            $organization = $user->activeOrganization();

            abort_if($organization === null, 403);

            $items = array_values($attributes['items']);
            unset($attributes['items']);

            $totals = $this->calculateTotals($items);

            $invoice = Invoice::create([
                ...$attributes,
                'subtotal' => $totals['subtotal'],
                'tax_amount' => $totals['tax_amount'],
                'total_amount' => $totals['total_amount'],
                'created_by' => $user->id,
            ]);

            foreach ($items as $position => $item) {
                $invoice->items()->create([
                    ...$item,
                    'line_total' => $totals['lines'][$position]['line_total'],
                    'position' => $position,
                ]);
            }

            ActivityLog::create([
                'organization_id' => $organization->id,
                'user_id' => $user->id,
                'action' => 'invoice.created',
                'subject_type' => Invoice::class,
                'subject_id' => $invoice->id,
                'description' => "Brouillon de facture créé par {$user->name}",
            ]);

            return $invoice->fresh('items');
        });
    }
}
