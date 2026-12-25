<?php

namespace App\Exceptions\Appointments;

use RuntimeException;

/**
 * AJOUT 2 C (2026-12-25) : « aucun démarrage tant que le prix final n'est pas clair pour tout le
 * monde » — levée par `StartAppointment` quand une proposition d'ajustement de prix est encore
 * `pending`, jamais contournable depuis le frontend.
 */
class PendingPriceAdjustmentException extends RuntimeException
{
    public function __construct()
    {
        parent::__construct('A price adjustment is still waiting for review — the job cannot start until it is approved or declined.');
    }
}
