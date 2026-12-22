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

        $message = "You've reached the {$plan->label()} plan's limit of {$limit} employees.";

        // `nextPlan()` n'est `null` que pour Pro, dont la limite elle-même est `null` — cette
        // exception n'est alors jamais levée (voir `SubscriptionLimits::assertCanAddEmployee()`),
        // mais le repli générique reste correct si jamais ce invariant changeait.
        $message .= $next !== null
            ? " Upgrade to the {$next->label()} plan at \${$next->monthlyPriceUsd()} to add up to {$next->employeeLimit()} employees."
            : ' Upgrade your plan to add more.';

        parent::__construct($message);
    }
}
