<?php

namespace App\Exceptions\Subscriptions;

use App\Enums\SubscriptionPlan;
use RuntimeException;

/**
 * Mission de finalisation, Partie 2.4 : limite d'employés appliquée côté serveur (jamais
 * seulement masquée côté React) — levée par `SubscriptionLimits::assertCanAddEmployee()` avant la
 * création d'une invitation. Le nombre « utilisé » compte les membres actifs ET les invitations
 * déjà en attente, pour qu'une organisation ne puisse pas dépasser sa limite en accumulant des
 * invitations non encore acceptées.
 */
class EmployeeLimitExceededException extends RuntimeException
{
    public function __construct(public readonly SubscriptionPlan $plan, public readonly int $limit)
    {
        $next = $plan->nextPlan();

        $message = "Vous avez atteint la limite de {$limit} employés de l'offre {$plan->label()}.";

        // `nextPlan()` n'est `null` que pour Pro, dont la limite elle-même est `null` — cette
        // exception n'est alors jamais levée (voir `SubscriptionLimits::assertCanAddEmployee()`),
        // mais le repli générique reste correct si jamais ce invariant changeait.
        $message .= $next !== null
            ? " Passez à l'offre {$next->label()} à {$next->monthlyPriceUsd()} \$ pour ajouter jusqu'à {$next->employeeLimit()} employés."
            : ' Changez de formule pour en ajouter davantage.';

        parent::__construct($message);
    }
}
