<?php

namespace App\Exceptions\OrganizationMembers;

use RuntimeException;

/**
 * Levée lors d'une tentative de réactiver un membre dans une organisation qui n'est elle-même
 * plus active (suspendue/archivée) — aucun statut de suspension globale au niveau `users` n'existe
 * dans `03_DATABASE_SCHEMA.md` ; le signal réel disponible est le statut de l'organisation.
 */
class OrganizationNotActiveException extends RuntimeException
{
    public function __construct()
    {
        parent::__construct("Cette organisation n'est plus active : la réactivation du membre est impossible.");
    }
}
