<?php

namespace App\Enums;

/**
 * Les trois formules commerciales ServiceFlow (mission de finalisation, Partie 2.1) — source
 * unique des prix/limites/fonctionnalités, consommée à la fois par la page `/pricing` et par le
 * moteur de limites côté serveur (`UsageLimitService` et consorts) pour qu'aucun des deux ne
 * puisse diverger de l'autre. Tarifs de référence en USD ; Paddle reste l'autorité sur le montant
 * réellement facturé dans la devise locale (voir `config/paddle.php`).
 */
enum SubscriptionPlan: string
{
    case Starter = 'starter';
    case Growth = 'growth';
    case Pro = 'pro';

    public function label(): string
    {
        return match ($this) {
            self::Starter => 'Starter',
            self::Growth => 'Growth',
            self::Pro => 'Pro',
        };
    }

    public function monthlyPriceUsd(): float
    {
        return $this->renewalPriceUsd(1);
    }

    /**
     * Prix TOTAL réellement facturé par Paddle pour cette durée (1/3/6 mois) — doit toujours
     * correspondre EXACTEMENT au Price Paddle réel configuré pour ce couple formule/durée (voir
     * `config('paddle.renewal_price_ids')`), jamais une valeur affichée différente de ce qui est
     * réellement débité. Confirmé par l'auteur du catalogue Paddle (2026-12-22) : les 9 Price
     * réels sont un simple multiple linéaire du prix mensuel (`monthlyPriceUsd() * $months`),
     * aucune remise 3/6 mois n'existe réellement — un `match` littéral reste préféré ici (plutôt
     * qu'un calcul) pour qu'un futur changement de grille tarifaire Paddle reste une simple
     * modification de ces constantes, jamais une hypothèse de calcul qui se périmerait en silence
     * si Paddle introduisait un jour une vraie remise.
     */
    public function renewalPriceUsd(int $months): float
    {
        return match ($this) {
            self::Starter => match ($months) {
                1 => 4.99,
                3 => 14.97,
                6 => 29.94,
            },
            self::Growth => match ($months) {
                1 => 9.99,
                3 => 29.97,
                6 => 59.94,
            },
            self::Pro => match ($months) {
                1 => 19.99,
                3 => 59.97,
                6 => 119.94,
            },
        };
    }

    /** Nombre maximum de membres actifs (hors owner ? non — owner inclus) dans l'organisation. `null` = illimité. */
    public function employeeLimit(): ?int
    {
        return match ($this) {
            self::Starter => 2,
            self::Growth => 10,
            self::Pro => null,
        };
    }

    /** Nombre maximum d'interventions créées par période mensuelle de facturation. `null` = illimité. */
    public function appointmentsPerMonthLimit(): ?int
    {
        return match ($this) {
            self::Starter => 30,
            self::Growth => 200,
            self::Pro => null,
        };
    }

    /**
     * Formule immédiatement supérieure (Starter -> Growth -> Pro), `null` pour Pro — utilisée pour
     * suggérer un upgrade concret (nom + prix) dans les messages de limite atteinte
     * (`EmployeeLimitExceededException`), jamais un texte générique "upgrade your plan".
     */
    public function nextPlan(): ?self
    {
        return match ($this) {
            self::Starter => self::Growth,
            self::Growth => self::Pro,
            self::Pro => null,
        };
    }

    public function hasFinancialDashboard(): bool
    {
        return $this !== self::Starter;
    }

    public function hasFullReports(): bool
    {
        return $this === self::Pro;
    }

    public function supportChannel(): string
    {
        return match ($this) {
            self::Starter => 'email',
            self::Growth, self::Pro => 'whatsapp',
        };
    }

    public function supportResponseTime(): string
    {
        return match ($this) {
            self::Starter => '48h',
            self::Growth => '24h',
            self::Pro => '2h',
        };
    }

    /**
     * Repli legacy uniquement (correction audit permissions, Partie 2.1) : avant cette correction,
     * l'essai portait toujours sur Growth sans choix. Depuis, l'essai porte sur la formule
     * réellement choisie à l'inscription (`Subscription::plan`, voir `StartOrganizationSubscription`
     * et `Subscription::effectivePlan()`) — cette méthode ne sert plus que de repli pour une
     * `Subscription` antérieure dont `plan` serait resté `null` pendant l'essai.
     */
    public static function trialPlan(): self
    {
        return self::Growth;
    }

    public const TRIAL_DAYS = 14;

    /**
     * Représentation sérialisable des trois formules, consommée telle quelle par les pages
     * `welcome` et `pricing` côté React (évite de dupliquer prix/limites dans le TypeScript).
     *
     * Toujours en USD, quelle que soit la devise de facturation propre de l'organisation du
     * visiteur (`App\Models\Organization::currency`, qui ne concerne QUE ce que l'organisation
     * facture à SES PROPRES clients, jamais l'abonnement ServiceFlow lui-même). Décision
     * explicite (2026-12-22) : ServiceFlow vend dans le monde entier et Paddle ne règle de toute
     * façon pas les abonnements en XOF/XAF/GNF/NGN/GHS (absentes de sa liste de devises de
     * règlement) — un équivalent d'affichage dans ces devises n'était jamais ce qui serait
     * réellement facturé, et risquait de semer la confusion (voire de bloquer une validation
     * Paddle) plutôt que d'aider. Un vrai Price Paddle EUR pour la France resterait possible plus
     * tard, mais comme une page dédiée explicite, jamais comme une conversion silencieuse ici.
     *
     * @return array<int, array<string, mixed>>
     */
    public static function catalog(): array
    {
        return array_map(
            fn (self $plan): array => [
                'id' => $plan->value,
                'label' => $plan->label(),
                'monthly_price_usd' => $plan->monthlyPriceUsd(),
                'renewal_prices_usd' => collect([1, 3, 6])->mapWithKeys(
                    fn (int $months) => [(string) $months => $plan->renewalPriceUsd($months)],
                ),
                'employee_limit' => $plan->employeeLimit(),
                'appointments_per_month_limit' => $plan->appointmentsPerMonthLimit(),
                'has_financial_dashboard' => $plan->hasFinancialDashboard(),
                'has_full_reports' => $plan->hasFullReports(),
                'support_channel' => $plan->supportChannel(),
                'support_response_time' => $plan->supportResponseTime(),
                'is_most_popular' => $plan === self::Growth,
            ],
            self::cases(),
        );
    }
}
