<?php

namespace App\Enums;

/**
 * 06_BUSINESS_LOGIC.md §6.7 : structure stricte de `recurrence_rule` propre à chaque fréquence,
 * validée par `App\Rules\ValidRecurrenceRule`.
 */
enum ContractFrequency: string
{
    case Once = 'once';
    case Daily = 'daily';
    case Weekly = 'weekly';
    case Monthly = 'monthly';

    public function label(): string
    {
        return match ($this) {
            self::Once => 'Once',
            self::Daily => 'Daily',
            self::Weekly => 'Weekly',
            self::Monthly => 'Monthly',
        };
    }
}
