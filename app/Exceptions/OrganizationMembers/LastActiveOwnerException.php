<?php

namespace App\Exceptions\OrganizationMembers;

use RuntimeException;

/**
 * Levée lorsqu'une opération (changement de rôle, désactivation) retirerait le dernier owner
 * actif d'une organisation — 04_SECURITY_AND_PERMISSIONS.md §3 : « une organisation doit toujours
 * avoir au moins un owner actif ». Revérifiée sous verrou transactionnel (lockForUpdate) pour
 * rester correcte face à des requêtes concurrentes, pas seulement au moment de la Policy.
 */
class LastActiveOwnerException extends RuntimeException
{
    public function __construct()
    {
        parent::__construct("Impossible d'effectuer cette action : il doit toujours rester au moins un owner actif dans l'organisation.");
    }
}
