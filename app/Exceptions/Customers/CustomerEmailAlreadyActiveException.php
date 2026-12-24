<?php

namespace App\Exceptions\Customers;

use RuntimeException;

/**
 * Levée quand une invitation (envoi ou activation) aboutirait à deux comptes clients actifs
 * (mot de passe défini) partageant la même adresse e-mail au sein de la MÊME organisation — la
 * connexion deviendrait ambiguë (`CustomerUserProvider` retrouve un client par e-mail seul).
 * Vérifiée à la fois à l'envoi (évite d'inviter inutilement) et à l'activation (défense en
 * profondeur contre une course entre l'envoi et le clic).
 */
class CustomerEmailAlreadyActiveException extends RuntimeException
{
    public function __construct()
    {
        parent::__construct('Cette adresse e-mail est déjà utilisée par un autre compte client actif.');
    }
}
