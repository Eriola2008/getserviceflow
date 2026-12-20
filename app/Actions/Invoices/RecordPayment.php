<?php

namespace App\Actions\Invoices;

use App\Enums\InvoiceStatus;
use App\Exceptions\Invoices\InvoiceNotPayableException;
use App\Exceptions\Invoices\PaymentExceedsBalanceException;
use App\Models\ActivityLog;
use App\Models\Invoice;
use App\Models\Payment;
use App\Models\User;
use Illuminate\Support\Facades\DB;

/**
 * 03_DATABASE_SCHEMA.md §8 / 06_BUSINESS_LOGIC.md §10.5 : `status` ne passe à `paid` que lorsque
 * le cumul des paiements couvre `total_amount` — jamais un bouton « marquer payée » manuel.
 * Verrouillage de la ligne `invoices` avant lecture/comparaison du cumul : protège contre deux
 * paiements concurrents faisant dépasser le solde ou provoquant une double transition vers
 * `paid` (même stratégie que `TransitionsInvoiceStatus`). `currency`/`customer_id` ne sont jamais
 * acceptés du client — toujours dérivés de la facture verrouillée.
 */
class RecordPayment
{
    /**
     * @param  array{amount: float|string, payment_method: string, paid_at: string, payment_reference?: string|null, notes?: string|null}  $attributes
     */
    public function handle(Invoice $invoice, array $attributes, User $actor): Payment
    {
        return DB::transaction(function () use ($invoice, $attributes, $actor) {
            /** @var Invoice $locked */
            $locked = Invoice::query()->whereKey($invoice->id)->lockForUpdate()->firstOrFail();

            if (! in_array($locked->status, [InvoiceStatus::Issued, InvoiceStatus::Sent], true)) {
                throw new InvoiceNotPayableException($locked->status);
            }

            // `RecordPaymentRequest` fait la même vérification hors verrou, sur un solde lu avant
            // l'acquisition du verrou — un paiement concurrent a pu s'intercaler entre-temps.
            if (bccomp((string) $attributes['amount'], $locked->balanceDue(), 2) > 0) {
                throw new PaymentExceedsBalanceException($locked->balanceDue());
            }

            $payment = Payment::create([
                ...$attributes,
                'organization_id' => $locked->organization_id,
                'customer_id' => $locked->customer_id,
                'invoice_id' => $locked->id,
                'currency' => $locked->currency,
                'received_by' => $actor->id,
            ]);

            ActivityLog::create([
                'organization_id' => $locked->organization_id,
                'user_id' => $actor->id,
                'action' => 'payment.recorded',
                'subject_type' => Payment::class,
                'subject_id' => $payment->id,
                'description' => "Paiement de {$payment->amount} {$payment->currency} enregistré sur la facture {$locked->invoice_number} par {$actor->name}",
            ]);

            if (bccomp($locked->amountPaid(), (string) $locked->total_amount, 2) >= 0) {
                $locked->update(['status' => InvoiceStatus::Paid]);

                ActivityLog::create([
                    'organization_id' => $locked->organization_id,
                    'user_id' => $actor->id,
                    'action' => 'invoice.paid',
                    'subject_type' => Invoice::class,
                    'subject_id' => $locked->id,
                    'description' => "Facture {$locked->invoice_number} intégralement payée",
                ]);
            }

            return $payment->fresh();
        });
    }
}
