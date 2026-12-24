<?php

namespace App\Actions\Invoices;

use App\Enums\InvoiceStatus;
use App\Exceptions\Invoices\InvalidInvoiceTransitionException;
use App\Models\ActivityLog;
use App\Models\DocumentSequence;
use App\Models\Invoice;
use App\Models\Organization;
use App\Models\User;
use App\Notifications\InvoiceSentNotification;
use Illuminate\Support\Facades\DB;

/**
 * 06_BUSINESS_LOGIC.md §10.3 : le numéro définitif n'est attribué qu'à l'émission, jamais à la
 * création du brouillon. Numérotation par organisation ET par année civile
 * (`document_sequences`, `UNIQUE(organization_id, document_type, year)`).
 *
 * Stratégie de verrouillage identique à `CreateCustomer` (Phase 4) : verrouiller la ligne
 * `organizations` en premier sérialise toute émission concurrente pour cette organisation, avant
 * de lire/incrémenter `document_sequences` — jamais un verrou sur un agrégat `COUNT(*)`.
 *
 * **Correction (Lot 8a, 2026-12-25, bug réel signalé) :** `ClientInvoiceController` rend une
 * facture visible au client dès `issued` (jamais seulement `sent`, voir son commentaire), mais
 * la notification client n'était déclenchée qu'à `SendInvoice` — un owner qui n'émettait JAMAIS
 * le second clic "Send" pensait à tort que son client avait été notifié alors qu'il ne l'était
 * pas. La notification est désormais déclenchée ICI, au moment exact où la facture devient
 * visible, jamais retardée à une seconde étape manuelle optionnelle. `SendInvoice` ne renotifie
 * plus (il ne fait plus qu'enregistrer qu'elle a été transmise par un canal externe).
 */
class IssueInvoice
{
    public function handle(Invoice $invoice, User $actor): Invoice
    {
        $issued = DB::transaction(function () use ($invoice, $actor) {
            Organization::query()->whereKey($invoice->organization_id)->lockForUpdate()->firstOrFail();

            /** @var Invoice $locked */
            $locked = Invoice::query()->whereKey($invoice->id)->lockForUpdate()->firstOrFail();

            if (! $locked->status->canTransitionTo(InvoiceStatus::Issued)) {
                throw new InvalidInvoiceTransitionException($locked->status, InvoiceStatus::Issued);
            }

            $year = (int) now()->year;

            $sequence = DocumentSequence::firstOrCreate(
                ['document_type' => 'invoice', 'year' => $year],
                ['current_number' => 0],
            );
            $sequence->increment('current_number');

            $locked->update([
                'status' => InvoiceStatus::Issued,
                'invoice_number' => sprintf('INV-%d-%04d', $year, $sequence->current_number),
                'issue_date' => now()->toDateString(),
                'issued_at' => now(),
            ]);

            ActivityLog::create([
                'organization_id' => $locked->organization_id,
                'user_id' => $actor->id,
                'action' => 'invoice.issued',
                'subject_type' => Invoice::class,
                'subject_id' => $locked->id,
                'description' => "Invoice {$locked->invoice_number} issued by {$actor->name}",
            ]);

            return $locked->fresh();
        });

        // Envoyé APRÈS le commit de la transaction, jamais depuis l'intérieur — même principe
        // que `ConfirmAppointment`/`ProcessPaddleWebhookEvent`. Notifie le vrai modèle `Customer`
        // (jamais une route anonyme) pour que `database`/`webpush` fonctionnent même sans e-mail
        // — `via()` exclut `mail` lui-même dans ce cas.
        $issued->customer?->notify(new InvoiceSentNotification($issued->load('items')));

        return $issued;
    }
}
