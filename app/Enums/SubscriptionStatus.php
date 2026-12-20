<?php

namespace App\Enums;

/**
 * Statut d'abonnement SaaS ServiceFlow pour une organisation cliente. `Trialing` est posé par
 * `CreateOrganization` elle-même (essai automatique de 14 jours, mission de finalisation Partie
 * 2.3) — c'est le SEUL statut jamais dérivé d'un webhook Paddle. Tous les autres (`active`,
 * `past_due`, `paused`, `canceled`) restent dérivés exclusivement des webhooks Paddle Billing
 * vérifiés (`subscription.*`), jamais d'une redirection navigateur après paiement (mission
 * Paddle, autorisation explicite). `None` reste réservé à un état transitoire avant la création du
 * compte (jamais observé en pratique depuis que l'essai est automatique).
 */
enum SubscriptionStatus: string
{
    case None = 'none';
    case Trialing = 'trialing';
    case Active = 'active';
    case PastDue = 'past_due';
    case Paused = 'paused';
    case Canceled = 'canceled';

    public function label(): string
    {
        return match ($this) {
            self::None => 'No subscription',
            self::Trialing => 'Free trial',
            self::Active => 'Active',
            self::PastDue => 'Past due',
            self::Paused => 'Paused',
            self::Canceled => 'Canceled',
        };
    }
}
