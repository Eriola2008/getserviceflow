<?php

namespace App\Exceptions\OrganizationInvitations;

use RuntimeException;

/**
 * Levée lorsque l'utilisateur acceptant l'invitation est déjà membre (actif ou non) de
 * l'organisation cible — évite une violation de la contrainte UNIQUE(organization_id, user_id).
 */
class AlreadyOrganizationMemberException extends RuntimeException
{
    public function __construct()
    {
        parent::__construct('You are already a member of this organization.');
    }
}
