<?php

namespace App\Enums;

/**
 * Mêmes valeurs que `RecordPaymentRequest` (paiement saisi directement par owner/manager,
 * inchangé) — une seule liste de moyens de paiement dans toute l'application, jamais deux
 * ensembles différents selon qui enregistre le paiement.
 */
enum PaymentMethod: string
{
    case Cash = 'cash';
    case BankTransfer = 'bank_transfer';
    case Cheque = 'cheque';
    case MobileMoney = 'mobile_money';
    case Card = 'card';
    case Paypal = 'paypal';
    case Other = 'other';

    public function label(): string
    {
        return match ($this) {
            self::Cash => 'Cash',
            self::BankTransfer => 'Bank transfer',
            self::Cheque => 'Cheque',
            self::MobileMoney => 'Mobile Money',
            self::Card => 'Card',
            self::Paypal => 'PayPal',
            self::Other => 'Other',
        };
    }
}
