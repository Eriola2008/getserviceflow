<?php

namespace App\Actions\Invoices;

use App\Actions\Appointments\CreateAppointment;
use App\Enums\AppointmentRequestStatus;
use App\Enums\InvoiceStatus;
use App\Enums\PaymentProofStatus;
use App\Exceptions\Invoices\InvalidInvoiceTransitionException;
use App\Models\ActivityLog;
use App\Models\AppointmentRequest;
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
 *
 * Flux de paiement complet (2026-12-27) : quand la facture validée vient du parcours "paiement
 * avant le travail" (`appointment_id` encore `null` à ce stade — voir
 * `AppointmentRequestController::offerPrice()`), c'est ICI, et seulement ici, que la vraie
 * `Appointment` est enfin créée — confirmation explicite du porteur du projet : rien n'apparaît
 * sur le calendrier/l'agenda de l'employé tant que le paiement n'est pas confirmé. Mêmes
 * attributs que `ClientAppointmentRequestController::acceptOffer()` (même conversion de fuseau
 * horaire pour `offered_start_at`), dans la MÊME transaction que le paiement : si
 * `CreateAppointment` échoue (ex. limite d'abonnement atteinte), tout annule — la facture reste
 * non payée, la preuve reste en attente, jamais un paiement confirmé sans mission réelle créée.
 */
class ValidatePaymentProof
{
    public function __construct(private readonly CreateAppointment $createAppointment) {}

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

            $appointmentId = null;

            // Un `appointment_id` absent ne signifie PAS, à lui seul, "vient du parcours paiement
            // avant le travail" — une facture créée manuellement (`InvoiceController`, jamais liée
            // à une demande) n'en a pas non plus. Seule l'existence réelle d'une `AppointmentRequest`
            // pointant vers cette facture déclenche la création de mission ici.
            $appointmentRequest = $locked->appointment_id === null
                ? AppointmentRequest::where('invoice_id', $locked->id)->lockForUpdate()->first()
                : null;

            if ($appointmentRequest !== null) {
                $wallClockStart = $appointmentRequest->offered_start_at->copy()
                    ->setTimezone($appointmentRequest->organization->timezone)
                    ->format('Y-m-d H:i:s');

                $appointment = $this->createAppointment->handle($appointmentRequest->priceSetBy, [
                    'customer_id' => $appointmentRequest->customer_id,
                    'service_id' => $appointmentRequest->service_id,
                    'title' => $appointmentRequest->title ?? $appointmentRequest->service?->name,
                    'description' => $appointmentRequest->notes,
                    'address' => $appointmentRequest->customer->address,
                    'scheduled_start_at' => $wallClockStart,
                    'organization_member_ids' => [$appointmentRequest->offered_member_id],
                    'unit_price' => $appointmentRequest->final_price,
                    'tax_rate' => 0,
                    'currency' => $appointmentRequest->organization->currency,
                    'payment_collection_method' => $appointmentRequest->payment_collection_method?->value,
                    'payment_timing' => $appointmentRequest->payment_timing?->value,
                ]);

                $appointmentId = $appointment->id;

                $appointmentRequest->update([
                    'status' => AppointmentRequestStatus::Approved,
                    'appointment_id' => $appointment->id,
                    'reviewed_at' => now(),
                ]);
            }

            $locked->update([
                'status' => InvoiceStatus::Paid,
                ...($appointmentId !== null ? ['appointment_id' => $appointmentId] : []),
            ]);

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
