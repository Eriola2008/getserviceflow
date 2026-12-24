<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Durée de validité d'une invitation client (en heures)
    |--------------------------------------------------------------------------
    |
    | Invitation client par e-mail (2026-12-24) : 48h par défaut, volontairement plus court que
    | les invitations d'équipe (7 jours) — un client qui tarde à activer son compte peut toujours
    | en redemander un depuis sa fiche ("Renvoyer l'invitation"), aucune perte de données.
    |
    */
    'invitation_ttl_hours' => env('CUSTOMER_INVITATION_TTL_HOURS', 48),

];
