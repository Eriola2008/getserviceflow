<?php

namespace App\Enums;

/**
 * Flux de paiement complet (2026-12-27) : choix du client à la demande de service — avant le
 * travail (preuve de paiement exigée avant qu'une vraie `Appointment` existe, voir
 * `ValidatePaymentProof`) ou après validation de l'entreprise (facture automatique à la
 * validation, voir `ValidateAppointment`). Toujours un choix du client, jamais un défaut
 * d'organisation (contrairement à `PaymentCollectionMethod`).
 */
enum PaymentTiming: string
{
    case BeforeWork = 'before_work';
    case AfterValidation = 'after_validation';

    public function label(): string
    {
        return match ($this) {
            self::BeforeWork => 'Pay before work starts',
            self::AfterValidation => 'Pay after the job is validated',
        };
    }
}
