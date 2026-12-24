<?php

namespace App\Exceptions\Invoices;

use App\Enums\InvoiceStatus;
use RuntimeException;

/**
 * Levée lorsqu'une transition de statut de facture est demandée depuis un état qui ne l'autorise
 * pas (03_DATABASE_SCHEMA.md §8) — notamment depuis un statut terminal (`paid`/`cancelled`).
 */
class InvalidInvoiceTransitionException extends RuntimeException
{
    public function __construct(public readonly InvoiceStatus $from, public readonly InvoiceStatus $to)
    {
        parent::__construct("Le passage de « {$from->label()} » à « {$to->label()} » n'est pas autorisé.");
    }
}
