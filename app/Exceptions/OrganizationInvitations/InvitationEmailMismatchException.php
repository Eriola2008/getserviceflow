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
        parent::__construct('This invitation was sent to a different email address than the one you are signed in with.');
    }
}
