<?php

namespace App\Enums;

/**
 * 06_BUSINESS_LOGIC.md §6.6 : transitions autorisées entre les 4 statuts de contrat.
 * `Ended`/`Cancelled` sont terminaux (aucune transition sortante) — un contrat qui doit reprendre
 * nécessite la création d'un nouveau contrat, jamais une réactivation de l'ancien.
 */
enum ContractStatus: string
{
    case Active = 'active';
    case Paused = 'paused';
    case Ended = 'ended';
    case Cancelled = 'cancelled';

    public function label(): string
    {
        return match ($this) {
            self::Active => 'Active',
            self::Paused => 'Paused',
            self::Ended => 'Ended',
            self::Cancelled => 'Cancelled',
        };
    }

    /**
     * @return array<int, self>
     */
    public function allowedTransitions(): array
    {
        return match ($this) {
            self::Active => [self::Paused, self::Ended, self::Cancelled],
            self::Paused => [self::Active, self::Ended, self::Cancelled],
            self::Ended, self::Cancelled => [],
        };
    }

    public function canTransitionTo(self $target): bool
    {
        return in_array($target, $this->allowedTransitions(), true);
    }

    public function isTerminal(): bool
    {
        return $this === self::Ended || $this === self::Cancelled;
    }
}
