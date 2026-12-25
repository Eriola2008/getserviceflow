<?php

namespace App\Actions\Invoices;

use App\Enums\InvoiceStatus;
use App\Enums\PaymentProofStatus;
use App\Models\ActivityLog;
use App\Models\Invoice;
use App\Models\PaymentProof;
use App\Models\User;
use App\Notifications\PaymentProofDeclinedNotification;
use Illuminate\Support\Facades\DB;

/**
 * Lot 8c (2026-12-25) : owner/manager refuse une preuve de paiement — la facture repasse EXACTEMENT
 * au statut qu'elle avait avant la soumission (`invoice_status_before`, enregistré par
 * `SubmitPaymentProof`/`SubmitCashReceivedDeclaration`), jamais une valeur devinée.
 */
class DeclinePaymentProof
{
    public function handle(PaymentProof $proof, User $actor, string $reason): Invoice
    {
        $invoice = DB::transaction(function () use ($proof, $actor, $reason) {
            /** @var PaymentProof $lockedProof */
            $lockedProof = PaymentProof::query()->whereKey($proof->id)->lockForUpdate()->firstOrFail();

            abort_if($lockedProof->status !== PaymentProofStatus::Pending, 409, 'This payment proof has already been reviewed.');

            /** @var Invoice $locked */
            $locked = Invoice::query()->whereKey($lockedProof->invoice_id)->lockForUpdate()->firstOrFail();

            $restoredStatus = InvoiceStatus::from($lockedProof->invoice_status_before);

            $locked->update(['status' => $restoredStatus]);

            $lockedProof->update([
                'status' => PaymentProofStatus::Declined,
                'reviewed_by' => $actor->id,
                'reviewed_at' => now(),
                'decline_reason' => $reason,
            ]);

            ActivityLog::create([
                'organization_id' => $locked->organization_id,
                'user_id' => $actor->id,
                'action' => 'invoice.payment_proof_declined',
                'subject_type' => Invoice::class,
                'subject_id' => $locked->id,
                'description' => "Payment proof declined for invoice {$locked->invoice_number} by {$actor->name}",
            ]);

            return $locked->fresh();
        });

        $invoice->customer?->notify(new PaymentProofDeclinedNotification($invoice, $reason));

        return $invoice;
    }
}
