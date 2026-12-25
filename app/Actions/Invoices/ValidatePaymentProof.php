<?php

namespace App\Actions\Invoices;

use App\Enums\InvoiceStatus;
use App\Enums\PaymentProofStatus;
use App\Exceptions\Invoices\InvalidInvoiceTransitionException;
use App\Models\ActivityLog;
use App\Models\Invoice;
use App\Models\Payment;
use App\Models\PaymentProof;
use App\Models\User;
use App\Notifications\PaymentProofValidatedNotification;
use Illuminate\Support\Facades\DB;

/**
 * Lot 8c (2026-12-25) : owner/manager valide une preuve de paiement en attente — seule action qui
 * fait réellement passer la facture à `paid`, en créant un `Payment` réel (même table que
 * `RecordPayment`, pour que `amountPaid()`/`balanceDue()` restent la seule source de vérité,
 * jamais une seconde comptabilité parallèle). Marque le solde total réglé (montant de la preuve
 * non comparé au centime près : si le montant semblait incorrect, l'owner/manager doit refuser
 * et demander une nouvelle soumission, jamais une validation partielle ambiguë).
 */
class ValidatePaymentProof
{
    public function handle(PaymentProof $proof, User $actor): Invoice
    {
        $invoice = DB::transaction(function () use ($proof, $actor) {
            /** @var PaymentProof $lockedProof */
            $lockedProof = PaymentProof::query()->whereKey($proof->id)->lockForUpdate()->firstOrFail();

            abort_if($lockedProof->status !== PaymentProofStatus::Pending, 409, 'This payment proof has already been reviewed.');

            /** @var Invoice $locked */
            $locked = Invoice::query()->whereKey($lockedProof->invoice_id)->lockForUpdate()->firstOrFail();

            if (! $locked->status->canTransitionTo(InvoiceStatus::Paid)) {
                throw new InvalidInvoiceTransitionException($locked->status, InvoiceStatus::Paid);
            }

            $balance = $locked->balanceDue();

            Payment::create([
                'customer_id' => $locked->customer_id,
                'invoice_id' => $locked->id,
                'payment_reference' => $lockedProof->payment_reference,
                'amount' => $balance,
                'currency' => $locked->currency,
                'payment_method' => $lockedProof->payment_method->value,
                'paid_at' => $lockedProof->paid_at,
                'received_by' => $actor->id,
                'notes' => "Validated from payment proof #{$lockedProof->id}",
            ]);

            $locked->update(['status' => InvoiceStatus::Paid]);

            $lockedProof->update([
                'status' => PaymentProofStatus::Approved,
                'reviewed_by' => $actor->id,
                'reviewed_at' => now(),
            ]);

            ActivityLog::create([
                'organization_id' => $locked->organization_id,
                'user_id' => $actor->id,
                'action' => 'invoice.payment_proof_validated',
                'subject_type' => Invoice::class,
                'subject_id' => $locked->id,
                'description' => "Payment proof validated for invoice {$locked->invoice_number} by {$actor->name}",
            ]);

            return $locked->fresh();
        });

        $invoice->customer?->notify(new PaymentProofValidatedNotification($invoice));

        return $invoice;
    }
}
