<?php

namespace App\Exceptions\OrganizationInvitations;

use RuntimeException;

/**
 * Levée lors d'une tentative de créer une seconde invitation "pending" pour la même organisation
 * et la même adresse e-mail. Le flux correct est une réémission (resend), pas une nouvelle ligne.
 */
class PendingInvitationAlreadyExistsException extends RuntimeException
{
    public function __construct()
    {
        parent::__construct('Une invitation est déjà en attente pour cette adresse e-mail. Utilisez la réémission plutôt que d\'en créer une nouvelle.');
    }
}
