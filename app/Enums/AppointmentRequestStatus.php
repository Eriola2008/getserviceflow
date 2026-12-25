<?php

namespace App\Enums;

/**
 * Lot 2 (rework, 2026-12-25) : `awaiting_price_acceptance` ajouté pour la négociation de prix à
 * un seul tour — owner/manager fixe `final_price`/`offered_start_at`/`offered_member_id`
 * (`AppointmentRequest::offerPrice()` conceptuellement, voir le contrôleur), le client accepte
 * (-> `approved`, la vraie `Appointment` est créée) ou refuse (-> `declined`). Jamais de
 * négociation en plusieurs tours : une seule offre, un seul accept/decline.
 */
enum AppointmentRequestStatus: string
{
    case Pending = 'pending';
    case AwaitingPriceAcceptance = 'awaiting_price_acceptance';
    case Approved = 'approved';
    case Declined = 'declined';

    public function label(): string
    {
        return match ($this) {
            self::Pending => 'Pending',
            self::AwaitingPriceAcceptance => 'Price offer sent',
            self::Approved => 'Approved',
            self::Declined => 'Declined',
        };
    }
}
