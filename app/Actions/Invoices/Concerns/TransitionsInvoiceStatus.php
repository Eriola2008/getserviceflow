<?php

namespace App\Actions\Invoices\Concerns;

use App\Enums\InvoiceStatus;
use App\Exceptions\Invoices\InvalidInvoiceTransitionException;
use App\Models\ActivityLog;
use App\Models\Invoice;
use App\Models\User;
use Closure;
use Illuminate\Support\Facades\DB;

/**
 * Même stratégie que `TransitionsContractStatus` (Phase 6) : verrouillage de ligne avant de
 * vérifier la transition, statut relu sous verrou plutôt que depuis l'instance potentiellement
 * obsolète passée en paramètre.
 */
trait TransitionsInvoiceStatus
{
    /**
     * @param  array<string, mixed>|Closure(Invoice): array<string, mixed>  $extraAttributes
     */
    protected function applyTransition(
        Invoice $invoice,
        InvoiceStatus $target,
        User $actor,
        string $logAction,
        string $logVerb,
        array|Closure $extraAttributes = [],
    ): Invoice {
        return DB::transaction(function () use ($invoice, $target, $actor, $logAction, $logVerb, $extraAttributes) {
            /** @var Invoice $locked */
            $locked = Invoice::query()->whereKey($invoice->id)->lockForUpdate()->firstOrFail();

            if (! $locked->status->canTransitionTo($target)) {
                throw new InvalidInvoiceTransitionException($locked->status, $target);
            }

            $resolvedExtra = $extraAttributes instanceof Closure ? $extraAttributes($locked) : $extraAttributes;

            $locked->update(['status' => $target, ...$resolvedExtra]);

            ActivityLog::create([
                'organization_id' => $locked->organization_id,
                'user_id' => $actor->id,
                'action' => $logAction,
                'subject_type' => Invoice::class,
                'subject_id' => $locked->id,
                'description' => "Facture {$locked->invoice_number} {$logVerb} par {$actor->name}",
            ]);

            return $locked->fresh();
        });
    }
}
