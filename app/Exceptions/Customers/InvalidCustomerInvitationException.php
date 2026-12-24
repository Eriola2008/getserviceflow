<?php

namespace App\Exceptions\Customers;

use RuntimeException;

/**
 * Levée lorsque le jeton ne correspond à aucune invitation client, ou que l'invitation trouvée
 * n'est plus utilisable (expirée, déjà consommée — le compte a alors déjà un mot de passe).
 * Message volontairement générique : ne jamais révéler si le jeton "existe mais est expiré" vs
 * "n'existe pas", pour ne pas faciliter l'énumération (même convention que
 * `InvalidInvitationException` côté invitations d'équipe).
 */
class InvalidCustomerInvitationException extends RuntimeException
{
    public function __construct()
    {
        parent::__construct("Ce lien d'invitation n'est plus valable.");
    }
}
