<?php

namespace App\Actions\Invoices;

use App\Enums\InvoiceStatus;
use App\Enums\PaymentMethod;
use App\Exceptions\Invoices\InvalidInvoiceTransitionException;
use App\Models\ActivityLog;
use App\Models\Invoice;
use App\Models\OrganizationMember;
use App\Models\PaymentProof;
use App\Notifications\PaymentProofSubmittedNotification;
use Illuminate\Support\Facades\DB;

/**
 * Lot 8c/Lot 3 (2026-12-25) : un employé déclare avoir reçu des espèces sur sa mission — jamais
 * de photo obligatoire (contrairement à `SubmitPaymentProof`, côté client), mais la validation
 * finale reste exclusivement owner/manager (`ValidatePaymentProof`), exactement comme pour une
 * preuve client. Jamais payée automatiquement par cette seule déclaration.
 */
class SubmitCashReceivedDeclaration
{
    public function handle(Invoice $invoice, OrganizationMember $member, float|string $amount): PaymentProof
    {
        $proof = DB::transaction(function () use ($invoice, $member, $amount) {
            /** @var Invoice $locked */
            $locked = Invoice::query()->whereKey($invoice->id)->lockForUpdate()->firstOrFail();

            if (! $locked->status->canTransitionTo(InvoiceStatus::PaymentPendingVerification)) {
                throw new InvalidInvoiceTransitionException($locked->status, InvoiceStatus::PaymentPendingVerification);
            }

            $statusBefore = $locked->status;

            $proof = PaymentProof::create([
                'invoice_id' => $locked->id,
                'submitted_by_member_id' => $member->id,
                'amount' => $amount,
                'paid_at' => now()->toDateString(),
                'payment_method' => PaymentMethod::Cash,
                'invoice_status_before' => $statusBefore->value,
            ]);

            $locked->update(['status' => InvoiceStatus::PaymentPendingVerification]);

            ActivityLog::create([
                'organization_id' => $locked->organization_id,
                'user_id' => $member->user_id,
                'action' => 'invoice.cash_received_declared',
                'subject_type' => Invoice::class,
                'subject_id' => $locked->id,
                'description' => "Cash received declared by {$member->user->name} for invoice {$locked->invoice_number}",
            ]);

            return $proof;
        });

        $invoice->organization->notifyOwners(new PaymentProofSubmittedNotification($proof->fresh(['invoice'])));

        return $proof;
    }
}
