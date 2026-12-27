<?php

namespace App\Actions\Invoices;

use App\Enums\InvoiceStatus;
use App\Enums\PaymentMethod;
use App\Exceptions\Invoices\InvalidInvoiceTransitionException;
use App\Models\ActivityLog;
use App\Models\Customer;
use App\Models\Invoice;
use App\Models\PaymentProof;
use App\Notifications\PaymentProofSubmittedNotification;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Lot 8c (2026-12-25) : le client soumet une preuve de paiement manuel depuis son portail —
 * jamais une source de vérité financière à elle seule, seule la validation explicite d'un
 * owner/manager (`ValidatePaymentProof`) fait réellement passer la facture à `paid`. Acteur
 * `Customer`, jamais `User` : ne réutilise pas `TransitionsInvoiceStatus` (même raisonnement que
 * `ConfirmAppointmentByCustomer`), `activity_logs.user_id` reste `null`.
 *
 * Flux de paiement complet (2026-12-27) : "un clic, caméra ou galerie, sans formulaire
 * compliqué" — `amount`/`paid_at`/`payment_reference` sont désormais facultatifs et calculés ici
 * (solde dû / aujourd'hui / rien) plutôt que saisis par le client, pour que les DEUX points
 * d'entrée (facture normale, écran "payer maintenant" avant travail) bénéficient du même
 * comportement sans dupliquer la logique côté contrôleur.
 */
class SubmitPaymentProof
{
    /**
     * @param  array{amount?: float|string|null, paid_at?: string|null, payment_method: string, payment_reference?: string|null}  $attributes
     */
    public function handle(Invoice $invoice, Customer $customer, array $attributes, UploadedFile $photo): PaymentProof
    {
        $disk = (string) config('filesystems.default');
        $path = $photo->storeAs(
            "payment-proofs/{$invoice->organization_id}/{$invoice->id}",
            Str::uuid()->toString().'.'.$photo->extension(),
            $disk,
        );

        $proof = DB::transaction(function () use ($invoice, $customer, $attributes, $disk, $path, $photo) {
            /** @var Invoice $locked */
            $locked = Invoice::query()->whereKey($invoice->id)->lockForUpdate()->firstOrFail();

            if (! $locked->status->canTransitionTo(InvoiceStatus::PaymentPendingVerification)) {
                throw new InvalidInvoiceTransitionException($locked->status, InvoiceStatus::PaymentPendingVerification);
            }

            $statusBefore = $locked->status;

            $proof = PaymentProof::create([
                'invoice_id' => $locked->id,
                'submitted_by_customer_id' => $customer->id,
                'amount' => $attributes['amount'] ?? $locked->balanceDue(),
                'paid_at' => $attributes['paid_at'] ?? now()->toDateString(),
                'payment_method' => PaymentMethod::from($attributes['payment_method']),
                'payment_reference' => $attributes['payment_reference'] ?? null,
                'photo_disk' => $disk,
                'photo_path' => $path,
                'photo_mime_type' => $photo->getMimeType(),
                'invoice_status_before' => $statusBefore->value,
            ]);

            $locked->update(['status' => InvoiceStatus::PaymentPendingVerification]);

            ActivityLog::create([
                'organization_id' => $locked->organization_id,
                'user_id' => null,
                'action' => 'invoice.payment_proof_submitted',
                'subject_type' => Invoice::class,
                'subject_id' => $locked->id,
                'description' => "Payment proof submitted by {$customer->name} for invoice {$locked->invoice_number}",
            ]);

            return $proof;
        });

        // Envoyé APRÈS le commit de la transaction — même principe que `ConfirmAppointment`.
        $invoice->organization->notifyOwnersAndManagers(new PaymentProofSubmittedNotification($proof->fresh(['invoice'])));

        return $proof;
    }
}
