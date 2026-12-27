<?php

namespace App\Support;

use App\Enums\AppointmentRequestStatus;
use App\Enums\AppointmentStatus;
use App\Enums\InvoiceStatus;
use App\Enums\PaymentProofStatus;
use App\Models\Appointment;
use App\Models\AppointmentRequest;
use App\Models\Invoice;
use App\Models\PaymentProof;

/**
 * Flux de paiement complet (2026-12-27) : un seul vocabulaire d'étapes, calculé ici UNE SEULE
 * fois et jamais dupliqué par surface (liste owner, portail client, vue employé) — exactement le
 * risque de dérive signalé par le porteur du projet (demande #4 : « aucune étape ne doit pouvoir
 * être sautée dans le mauvais ordre » implique aussi qu'aucune formulation ne doit diverger d'un
 * écran à l'autre). Pure fonction, aucune requête ici — l'appelant charge
 * `appointment`/`invoice`/`latestProof` via eager loading, jamais une requête par ligne.
 *
 * `null` signifie « hors vocabulaire unifié, afficher le statut brut existant à la place » —
 * couvre les branches terminales refusées/annulées, qui n'apparaissent jamais dans la liste de
 * 10 étapes demandée (ce ne sont pas des étapes d'un parcours qui progresse, mais des sorties).
 */
final class JobJourneyStep
{
    /**
     * Point d'entrée liste owner/client : on part toujours d'une `AppointmentRequest`.
     * `appointment`/`invoice`/`paymentProofs` doivent déjà être eager-chargées par l'appelant
     * (`invoice.paymentProofs`, `appointment.invoices.paymentProofs`) — aucune requête ici.
     */
    public static function forRequest(AppointmentRequest $request): ?string
    {
        $appointment = $request->appointment;
        $invoice = $request->invoice ?? $appointment?->invoices->first();
        $latestProof = $invoice?->paymentProofs->sortByDesc('id')->first();

        return self::label($request, $appointment, $invoice, $latestProof);
    }

    /**
     * Point d'entrée liste appointments (owner/manager/employé partagent la même vue) : `null`
     * pour une mission créée directement, jamais issue d'une demande client — hors vocabulaire
     * unifié, l'appelant doit alors garder son statut brut existant. `appointmentRequest` doit
     * déjà être eager-chargée (`appointmentRequest.invoice.paymentProofs`), aucune requête ici.
     */
    public static function forAppointment(Appointment $appointment): ?string
    {
        $request = $appointment->appointmentRequest;

        if ($request === null) {
            return null;
        }

        $invoice = $appointment->invoices->first() ?? $request->invoice;
        $latestProof = $invoice?->paymentProofs->sortByDesc('id')->first();

        return self::label($request, $appointment, $invoice, $latestProof);
    }

    public static function label(
        AppointmentRequest $request,
        ?Appointment $appointment,
        ?Invoice $invoice,
        ?PaymentProof $latestProof,
    ): ?string {
        if ($request->status === AppointmentRequestStatus::Declined) {
            return null;
        }

        if ($appointment !== null && in_array($appointment->status, [AppointmentStatus::Cancelled, AppointmentStatus::NoShow], true)) {
            return null;
        }

        if ($request->status === AppointmentRequestStatus::Pending) {
            return 'Request sent';
        }

        if ($request->status === AppointmentRequestStatus::AwaitingPriceAcceptance) {
            if ($invoice === null) {
                return 'Price set';
            }

            if ($latestProof?->status === PaymentProofStatus::Pending) {
                return 'Proof sent';
            }

            if ($invoice->status === InvoiceStatus::Paid && $appointment === null) {
                // Transitoire : `ValidatePaymentProof` crée l'Appointment dans la même
                // transaction qui paie la facture — cet état n'est normalement jamais observé
                // entre deux requêtes, mais le libellé doit exister (demandé explicitement).
                return 'Payment confirmed';
            }

            return 'Awaiting payment';
        }

        // Approved : une vraie Appointment existe (pay-after dès acceptOffer(), pay-before dès
        // ValidatePaymentProof) — défensif si jamais absente malgré le statut.
        if ($appointment === null) {
            return 'Payment confirmed';
        }

        return match ($appointment->status) {
            AppointmentStatus::Scheduled, AppointmentStatus::Confirmed, AppointmentStatus::InProgress => 'Work in progress',
            AppointmentStatus::AwaitingValidation => 'Work done',
            AppointmentStatus::Completed => match (true) {
                $invoice === null => 'Validated by company',
                in_array($invoice->status, [InvoiceStatus::Issued, InvoiceStatus::Sent], true) => 'Invoice sent',
                $invoice->status === InvoiceStatus::Paid => 'Paid',
                default => 'Validated by company',
            },
            default => null,
        };
    }
}
