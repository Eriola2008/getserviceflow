<?php

namespace App\Enums;

/**
 * Lot 2 (rework, 2026-12-25) : choisi par le client DÈS la demande de service — distinct de
 * `PaymentMethod` (le moyen RÉELLEMENT utilisé au moment du paiement, décidé plus tard sur la
 * preuve de paiement). Visible par l'employé sur sa mission pour qu'il sache s'il doit encaisser
 * des espèces ou non (Lot 3).
 */
enum PaymentCollectionMethod: string
{
    case CashToEmployee = 'cash_to_employee';
    case PayDirectly = 'pay_directly';

    public function label(): string
    {
        return match ($this) {
            self::CashToEmployee => 'Cash to the team member on site',
            self::PayDirectly => 'Pay the company directly',
        };
    }
}
