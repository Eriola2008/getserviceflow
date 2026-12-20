<?php

namespace App\Exceptions\Appointments;

use RuntimeException;

/**
 * 06_BUSINESS_LOGIC.md §8.3 : empêche deux rendez-vous incompatibles d'occuper simultanément la
 * même ressource (un collaborateur). Vérifiée au niveau applicatif (requête + verrouillage de
 * ligne) — aucune contrainte d'exclusion PostgreSQL (`EXCLUDE USING gist`) n'est utilisée ici,
 * aucune autre table du projet n'en emploie et cela introduirait une dépendance (`btree_gist`) hors
 * du périmètre documenté.
 */
class AppointmentConflictException extends RuntimeException
{
    public function __construct()
    {
        parent::__construct('This team member already has an appointment during this time slot.');
    }
}
