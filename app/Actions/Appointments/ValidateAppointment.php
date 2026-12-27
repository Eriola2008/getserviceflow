<?php

namespace App\Actions\Appointments;

use App\Actions\Appointments\Concerns\TransitionsAppointmentStatus;
use App\Actions\Invoices\CreateInvoiceFromJob;
use App\Actions\Invoices\IssueInvoice;
use App\Enums\AppointmentStatus;
use App\Models\Appointment;
use App\Models\Invoice;
use App\Models\User;
use App\Notifications\JobCompletedNotification;

/**
 * Lot 1 (validation finale isolée, 2026-12-25) : seule action qui fait passer une mission à
 * `completed` — `awaiting_validation -> completed`, réservée à owner/manager (voir
 * `AppointmentPolicy::validateCompletion()`). C'est aussi la SEULE action qui notifie le client
 * que son service est terminé : jamais avant, jamais depuis `CompleteAppointment` (qui ne fait
 * que passer la mission en attente de validation).
 *
 * Flux de paiement complet (2026-12-27) : au moment même de la validation, si aucune facture
 * n'existe encore pour cette mission, une facture brouillon est auto-créée puis immédiatement
 * émise (`CreateInvoiceFromJob`/`IssueInvoice`) — couvre le paiement "après le travail" (le
 * paiement "avant" a déjà sa facture émise depuis `AppointmentRequestController::offerPrice()`).
 * Le flux manuel existant (`InvoiceController`) reste intact et inchangé pour les missions créées
 * directement par un owner, hors de ce parcours de demande client.
 */
class ValidateAppointment
{
    use TransitionsAppointmentStatus;

    public function __construct(
        private readonly CreateInvoiceFromJob $createInvoiceFromJob,
        private readonly IssueInvoice $issueInvoice,
    ) {}

    public function handle(Appointment $appointment, User $actor): Appointment
    {
        $validated = $this->applyTransition(
            $appointment,
            AppointmentStatus::Completed,
            $actor,
            'appointment.validated',
            'validated and completed',
            extraAttributes: ['validated_at' => now(), 'validated_by' => $actor->id],
        );

        if (Invoice::where('appointment_id', $validated->id)->doesntExist()) {
            $invoice = $this->createInvoiceFromJob->handle($actor, $validated);
            $this->issueInvoice->handle($invoice, $actor);
        }

        // Envoyé APRÈS le commit de la transaction — même principe que `ConfirmAppointment`.
        $validated->customer?->notify(new JobCompletedNotification($validated));

        return $validated;
    }
}
