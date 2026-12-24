<?php

namespace App\Enums;

/**
 * 03_DATABASE_SCHEMA.md §8 : statut unique de référence. `overdue`/`partially_paid` ne sont
 * jamais stockés (calculés dynamiquement, décision Phase 9 — voir note dans le schéma). `paid`
 * n'est jamais atteint par une action manuelle : il est déclenché automatiquement par
 * `RecordPayment` lorsque le cumul des paiements couvre `total_amount`.
 */
enum InvoiceStatus: string
{
    case Draft = 'draft';
    case Issued = 'issued';
    case Sent = 'sent';
    case Paid = 'paid';
    case Cancelled = 'cancelled';

    public function label(): string
    {
        return match ($this) {
            self::Draft => 'Brouillon',
            self::Issued => 'Émise',
            self::Sent => 'Envoyée',
            self::Paid => 'Payée',
            self::Cancelled => 'Annulée',
        };
    }

    /**
     * @return array<int, self>
     */
    public function allowedTransitions(): array
    {
        return match ($this) {
            self::Draft => [self::Issued, self::Cancelled],
            self::Issued => [self::Sent, self::Paid, self::Cancelled],
            self::Sent => [self::Paid, self::Cancelled],
            self::Paid, self::Cancelled => [],
        };
    }

    public function canTransitionTo(self $target): bool
    {
        return in_array($target, $this->allowedTransitions(), true);
    }

    public function isTerminal(): bool
    {
        return $this->allowedTransitions() === [];
    }
}
