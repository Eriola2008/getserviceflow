<?php

namespace App\Exceptions\OrganizationInvitations;

use RuntimeException;

/**
 * Levée lorsque le token ne correspond à aucune invitation, ou que l'invitation trouvée n'est
 * plus acceptable (déjà acceptée, révoquée, expirée). Message volontairement générique : ne
 * jamais révéler si le token "existe mais est expiré" vs "n'existe pas", pour ne pas faciliter
 * l'énumération.
 */
class InvalidInvitationException extends RuntimeException
{
    public function __construct()
    {
        parent::__construct('Cette invitation n\'est plus valable.');
    }
}
