<?php

namespace App\Enums;

/**
 * Lot 2 (rework, 2026-12-25) : un employé sur place propose un nouveau prix (Lot 3) — jamais
 * appliqué directement, un owner/manager doit valider (`unit_price` <- `adjusted_price`) ou
 * corriger (remplace `adjusted_price` par sa propre valeur avant validation). Le client est
 * informé dans les deux cas, avant que le travail ne démarre.
 */
enum PriceAdjustmentStatus: string
{
    case Pending = 'pending';
    case Approved = 'approved';
    case Declined = 'declined';

    public function label(): string
    {
        return match ($this) {
            self::Pending => 'Pending review',
            self::Approved => 'Approved',
            self::Declined => 'Declined',
        };
    }
}
