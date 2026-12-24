<?php

namespace App\Exceptions\Subscriptions;

use App\Enums\SubscriptionPlan;
use RuntimeException;

/**
 * Mission de finalisation, Partie 2.4 : limite de missions par période mensuelle de facturation,
 * appliquée côté serveur — levée par `SubscriptionLimits::assertCanCreateAppointment()` avant la
 * création d'une intervention. Le compteur porte sur toutes les interventions CRÉÉES dans la
 * période (y compris annulées/supprimées), jamais seulement celles encore actives : annuler une
 * intervention ne doit jamais permettre de contourner artificiellement la limite.
 */
class AppointmentLimitExceededException extends RuntimeException
{
    public function __construct(public readonly SubscriptionPlan $plan, public readonly int $limit)
    {
        parent::__construct(
            "Vous avez atteint la limite de {$limit} missions de l'offre {$plan->label()} pour cette période de facturation. Changez de formule pour en faire plus.",
        );
    }
}
