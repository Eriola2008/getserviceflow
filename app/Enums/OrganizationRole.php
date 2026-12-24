<?php

namespace App\Enums;

enum OrganizationRole: string
{
    case Owner = 'owner';
    case Manager = 'manager';
    case Employee = 'employee';

    public function label(): string
    {
        return match ($this) {
            self::Owner => 'Propriétaire',
            self::Manager => 'Manager',
            self::Employee => 'Employé',
        };
    }

    /**
     * Rôles autorisés à gérer les données financières (04_SECURITY_AND_PERMISSIONS.md §3.1).
     */
    public function canManageFinancials(): bool
    {
        return match ($this) {
            self::Owner, self::Manager => true,
            self::Employee => false,
        };
    }
}
