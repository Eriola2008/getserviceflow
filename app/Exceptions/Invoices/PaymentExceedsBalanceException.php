<?php

namespace App\Exceptions\Invoices;

use RuntimeException;

/**
 * Levée lorsque, sous verrou, le solde restant dû a changé depuis la validation de la requête
 * (un paiement concurrent a été enregistré entre-temps) et que le montant soumis dépasserait
 * désormais le solde réel — `RecordPaymentRequest` fait la même vérification hors verrou, lue
 * potentiellement avant le paiement concurrent (défense en profondeur, même principe que
 * `InvoiceNotPayableException`).
 */
class PaymentExceedsBalanceException extends RuntimeException
{
    public function __construct(public readonly string $balanceDue)
    {
        parent::__construct("The amount exceeds the remaining balance due ({$balanceDue}).");
    }
}
