<?php

namespace App\Exceptions\Customers;

use RuntimeException;

/**
 * Auto-inscription client + choix d'entreprise (2026-12-26) : levée quand l'e-mail saisi a déjà
 * une ligne `Customer` dans CETTE organisation précise (créée par l'owner ou par une précédente
 * auto-inscription) — jamais un second compte pour la même entreprise, la personne doit se
 * connecter avec le compte existant à la place.
 */
class CustomerJoinRequestEmailTakenException extends RuntimeException
{
    public function __construct()
    {
        parent::__construct('An account already exists for this email with this company — log in instead.');
    }
}
