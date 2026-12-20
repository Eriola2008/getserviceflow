<?php

namespace App\Actions\Contracts;

use App\Actions\Contracts\Concerns\TransitionsContractStatus;
use App\Enums\ContractStatus;
use App\Models\Contract;
use App\Models\User;

/**
 * 06_BUSINESS_LOGIC.md §6.6 : « end_date est renseignée (positionnée à la date de la transition si
 * absente) ». Une date de fin déjà planifiée dans le futur n'est jamais écrasée.
 */
class EndContract
{
    use TransitionsContractStatus;

    public function handle(Contract $contract, User $actor): Contract
    {
        return $this->applyTransition(
            $contract,
            ContractStatus::Ended,
            $actor,
            'contract.ended',
            'terminé',
            fn (Contract $locked) => $locked->end_date === null
                ? ['end_date' => now()->toDateString()]
                : [],
        );
    }
}
