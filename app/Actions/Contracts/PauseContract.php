<?php

namespace App\Actions\Contracts;

use App\Actions\Contracts\Concerns\TransitionsContractStatus;
use App\Enums\ContractStatus;
use App\Models\Contract;
use App\Models\User;

class PauseContract
{
    use TransitionsContractStatus;

    public function handle(Contract $contract, User $actor): Contract
    {
        return $this->applyTransition($contract, ContractStatus::Paused, $actor, 'contract.paused', 'mis en pause');
    }
}
