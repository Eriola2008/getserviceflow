<?php

namespace App\Enums;

/**
 * Auto-inscription client + choix d'entreprise (demande du porteur du projet, 2026-12-26) : un
 * client peut créer son propre compte sur `/client` et demander à rejoindre UNE organisation de
 * son choix, dans un annuaire public des entreprises actives. `NULL` sur `Customer::join_status`
 * (jamais une valeur de cet enum) signifie "sans objet" — un client créé directement par l'owner
 * (invitation classique, flux inchangé) n'a jamais eu de demande à approuver et garde un accès
 * plein dès le départ, exactement comme avant cette mission.
 */
enum CustomerJoinStatus: string
{
    case Pending = 'pending';
    case Accepted = 'accepted';
    case Declined = 'declined';

    public function label(): string
    {
        return match ($this) {
            self::Pending => 'Pending',
            self::Accepted => 'Accepted',
            self::Declined => 'Declined',
        };
    }
}
