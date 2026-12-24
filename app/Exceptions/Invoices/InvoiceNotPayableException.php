<?php

namespace App\Exceptions\Invoices;

use App\Enums\InvoiceStatus;
use RuntimeException;

/**
 * Levée lorsqu'un paiement est enregistré sur une facture qui n'est plus `issued`/`sent` sous
 * verrou (`InvoicePolicy::recordPayment` fait la même vérification hors verrou — défense en
 * profondeur, même principe que `InvalidInvoiceTransitionException`).
 */
class InvoiceNotPayableException extends RuntimeException
{
    public function __construct(public readonly InvoiceStatus $status)
    {
        parent::__construct("Impossible d'enregistrer un paiement sur une facture au statut « {$status->label()} ».");
    }
}
