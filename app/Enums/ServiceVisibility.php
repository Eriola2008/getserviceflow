<?php

namespace App\Enums;

enum ServiceVisibility: string
{
    case All = 'all';
    case Specific = 'specific';

    public function label(): string
    {
        return match ($this) {
            self::All => 'All customers',
            self::Specific => 'Specific customers',
        };
    }
}
