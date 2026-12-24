<?php

namespace App\Exceptions\Contracts;

use App\Enums\ContractStatus;
use RuntimeException;

/**
 * Levée lorsqu'une transition de statut de contrat est demandée depuis un état qui ne l'autorise
 * pas (06_BUSINESS_LOGIC.md §6.6) — notamment depuis un statut terminal (`ended`/`cancelled`).
 */
class InvalidContractTransitionException extends RuntimeException
{
    public function __construct(public readonly ContractStatus $from, public readonly ContractStatus $to)
    {
        parent::__construct("Transition from \"{$from->label()}\" to \"{$to->label()}\" is not allowed.");
    }
}
