<?php

namespace App\Exceptions\Customers;

use App\Models\Customer;
use Illuminate\Support\Collection;
use RuntimeException;

/**
 * Levée par CreateCustomer/UpdateCustomer lorsqu'un client existant de la même organisation
 * partage le même e-mail ou le même téléphone, et que l'appelant n'a pas explicitement confirmé
 * vouloir créer/enregistrer malgré ce doublon potentiel (06_BUSINESS_LOGIC.md §5.1 : signalé,
 * jamais fusionné automatiquement, jamais bloquant si l'utilisateur confirme).
 */
class DuplicateCustomerDetectedException extends RuntimeException
{
    /**
     * @param  Collection<int, Customer>  $matches
     */
    public function __construct(public readonly Collection $matches)
    {
        parent::__construct('Un ou plusieurs clients existants partagent la même adresse e-mail ou le même numéro de téléphone.');
    }
}
