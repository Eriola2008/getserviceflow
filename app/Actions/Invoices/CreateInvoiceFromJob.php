<?php

namespace App\Actions\Invoices;

use App\Actions\Invoices\Concerns\CalculatesInvoiceTotals;
use App\Models\ActivityLog;
use App\Models\Appointment;
use App\Models\AppointmentRequest;
use App\Models\Invoice;
use App\Models\User;
use Illuminate\Support\Facades\DB;

/**
 * Flux de paiement complet (2026-12-27) : facture auto-générée à partir d'une mission réelle déjà
 * validée (paiement après le travail, voir `ValidateAppointment`) ou d'une simple demande encore
 * sans mission (paiement avant le travail, voir `AppointmentRequestController::offerPrice()`) —
 * jamais les deux sources à la fois. Une seule ligne, reprenant le prix déjà accepté/fixé — jamais
 * recalculé ici (`CalculatesInvoiceTotals`, comme `CreateInvoice`). N'émet jamais la facture
 * elle-même (`IssueInvoice`, décision de l'appelant) : reste une simple création de brouillon.
 */
class CreateInvoiceFromJob
{
    use CalculatesInvoiceTotals;

    public function handle(User $actor, Appointment|AppointmentRequest $source): Invoice
    {
        return DB::transaction(function () use ($actor, $source) {
            if ($source instanceof Appointment) {
                $customerId = $source->customer_id;
                $appointmentId = $source->id;
                $currency = $source->currency;
                $description = $source->service?->name ?? $source->title;
                $unitPrice = (string) $source->unit_price;
                $taxRate = (string) $source->tax_rate;
                $serviceId = $source->service_id;
            } else {
                $customerId = $source->customer_id;
                $appointmentId = null;
                $currency = $source->organization->currency;
                $description = $source->service?->name ?? $source->title ?? 'Service';
                $unitPrice = (string) $source->final_price;
                $taxRate = '0';
                $serviceId = $source->service_id;
            }

            $items = [[
                'service_id' => $serviceId,
                'description' => $description,
                'quantity' => 1,
                'unit_price' => $unitPrice,
                'tax_rate' => $taxRate,
            ]];

            $totals = $this->calculateTotals($items);

            $invoice = Invoice::create([
                'customer_id' => $customerId,
                'appointment_id' => $appointmentId,
                'currency' => $currency,
                'subtotal' => $totals['subtotal'],
                'tax_amount' => $totals['tax_amount'],
                'total_amount' => $totals['total_amount'],
                'created_by' => $actor->id,
            ]);

            foreach ($items as $position => $item) {
                $invoice->items()->create([
                    ...$item,
                    'line_total' => $totals['lines'][$position]['line_total'],
                    'position' => $position,
                ]);
            }

            if ($source instanceof AppointmentRequest) {
                $source->update(['invoice_id' => $invoice->id]);
            }

            ActivityLog::create([
                'organization_id' => $invoice->organization_id,
                'user_id' => $actor->id,
                'action' => 'invoice.created',
                'subject_type' => Invoice::class,
                'subject_id' => $invoice->id,
                'description' => "Draft invoice auto-created from job by {$actor->name}",
            ]);

            return $invoice->fresh('items');
        });
    }
}
