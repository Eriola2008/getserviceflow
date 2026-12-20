<?php

namespace App\Exceptions\Appointments;

use RuntimeException;

/**
 * Photos Avant/Après obligatoires (retour terrain d'Abiola, Partie 4) : levée lorsque
 * `StartAppointment`/`CompleteAppointment` est appelée sans la photo requise déjà envoyée
 * (« before » pour démarrer, « after » pour terminer) — jamais contournable depuis le frontend,
 * revérifiée ici indépendamment de ce que montre l'interface.
 */
class RequiredAppointmentPhotoMissingException extends RuntimeException
{
    public function __construct(public readonly string $photoType)
    {
        $label = $photoType === 'before' ? 'a "Before" photo' : 'an "After" photo';

        parent::__construct("This appointment needs {$label} before it can move to this status.");
    }
}
