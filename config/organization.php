<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Durée de validité d'une invitation (en jours)
    |--------------------------------------------------------------------------
    |
    | 04_SECURITY_AND_PERMISSIONS.md §9 : expiration configurable. Vérifiée à la fois en continu
    | (commande planifiée) et en direct au moment de l'acceptation.
    |
    */
    'invitation_ttl_days' => env('ORGANIZATION_INVITATION_TTL_DAYS', 7),

];
