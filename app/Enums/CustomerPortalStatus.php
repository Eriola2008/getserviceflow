<?php

namespace App\Enums;

/**
 * Invitation client par e-mail (2026-12-24) : les 3 états possibles de l'accès au portail
 * client, affichés sur la fiche client (voir `Customer::portalStatus()`). Valeurs volontairement
 * neutres (anglais) — la traduction d'affichage est une responsabilité du frontend, jamais du
 * backend (même convention que `CustomerStatus`).
 */
enum CustomerPortalStatus: string
{
    case NotInvited = 'not_invited';
    case Invited = 'invited';
    case Active = 'active';
}
