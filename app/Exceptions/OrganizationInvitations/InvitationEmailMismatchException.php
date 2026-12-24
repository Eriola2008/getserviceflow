<?php

namespace App\Exceptions\OrganizationInvitations;

use RuntimeException;

/**
 * Levée lorsqu'un utilisateur authentifié tente d'accepter une invitation adressée à une autre
 * adresse e-mail que la sienne — empêche qu'une session active détourne un lien destiné à
 * quelqu'un d'autre.
 */
class InvitationEmailMismatchException extends RuntimeException
{
    public function __construct()
    {
        parent::__construct('Cette invitation a été envoyée à une autre adresse e-mail que celle avec laquelle vous êtes connecté.');
    }
}
