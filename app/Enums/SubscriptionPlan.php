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

    public function monthlyPriceUsd(): int
    {
        return match ($this) {
            self::Starter => 19,
            self::Growth => 49,
            self::Pro => 99,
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
     * Essai gratuit de 14 jours (mission, Partie 2.3) : toujours aligné sur Growth, quelle que
     * soit la formule choisie à l'inscription — jamais Pro (pas de rapports complets non plus).
     */
    public static function trialPlan(): self
    {
        return self::Growth;
    }

    public const TRIAL_DAYS = 14;

    /**
     * Mission de finalisation (devises internationales), Partie 1.3 : prix commerciaux FIXES par
     * devise — jamais une conversion dynamique au taux du jour. Distinct et plus restreint que
     * `App\Models\Organization::currency` (la devise de FACTURATION de l'organisation à SES
     * PROPRES clients, totalement indépendante) : ceci ne couvre QUE l'abonnement SaaS
     * ServiceFlow lui-même.
     *
     * IMPORTANT — recherche effectuée (voir rapport de mission), pas une supposition : Paddle
     * Billing ne règle PAS les abonnements en XOF, XAF, GNF, NGN ni GHS (absentes de sa liste de
     * devises de règlement) — ces pays restent des pays acheteurs supportés par Paddle, mais
     * facturés en USD. Les montants FCFA/Naira/Cedi ci-dessous sont donc des équivalents
     * D'AFFICHAGE indicatifs uniquement (page tarifs/marketing), jamais une facturation Paddle
     * réelle dans ces devises — `isRealPaddlePrice()` distingue explicitement les deux pour que
     * l'interface ne prétende jamais facturer dans une devise que Paddle ne règle pas réellement.
     *
     * Aucune entrée pour CAD (Canada est un marché RÉEL de règlement Paddle — nécessite une
     * vraie décision commerciale, jamais inventée ici) ni pour PRO sur aucune devise hors USD
     * (aucun prix de référence fourni) : `displayPriceFor()` renvoie `null` dans ces deux cas,
     * l'interface doit alors n'afficher que le prix USD.
     */
    private const DISPLAY_PRICES = [
        'XOF' => ['starter' => 11_400, 'growth' => 29_400],
        'XAF' => ['starter' => 11_400, 'growth' => 29_400],
        // Aucun prix de référence fourni pour la Guinée — approximation indicative calculée
        // depuis un taux USD/GNF courant (~8 650, décembre 2026), arrondie, PAS une décision
        // commerciale validée : à confirmer avant tout usage contractuel.
        'GNF' => ['starter' => 164_000, 'growth' => 424_000],
        'NGN' => ['starter' => 28_500, 'growth' => 73_500],
        'GHS' => ['starter' => 285, 'growth' => 735],
        'EUR' => ['starter' => 17.50, 'growth' => 45],
    ];

    /**
     * Devises de règlement Paddle réellement confirmées pour ce prix (voir recherche ci-dessus) —
     * EUR seule pour l'instant parmi celles ayant un prix défini : un vrai Price Paddle en EUR
     * peut être créé pour la France. XOF/XAF/GNF/NGN/GHS restent des équivalents d'affichage,
     * l'abonnement correspondant reste facturé en USD par Paddle.
     */
    private const REAL_PADDLE_SETTLEMENT_CURRENCIES = ['USD', 'EUR'];

    /**
     * @return array{amount: float, currency: string, is_real_paddle_price: bool}|null `null` si
     *                                                                                 aucun prix de référence n'existe pour cette formule dans cette devise (Pro hors USD,
     *                                                                                 CAD, ou toute devise non listée) — l'appelant doit alors retomber sur `monthlyPriceUsd()`.
     */
    public function displayPriceFor(string $currencyCode): ?array
    {
        $amount = self::DISPLAY_PRICES[$currencyCode][$this->value] ?? null;

        if ($amount === null) {
            return null;
        }

        return [
            'amount' => (float) $amount,
            'currency' => $currencyCode,
            'is_real_paddle_price' => in_array($currencyCode, self::REAL_PADDLE_SETTLEMENT_CURRENCIES, true),
        ];
    }

    /**
     * Représentation sérialisable des trois formules, consommée telle quelle par les pages
     * `welcome` et `pricing` côté React (évite de dupliquer prix/limites dans le TypeScript).
     *
     * `$displayCurrency` : devise de l'organisation du visiteur (`null` pour un visiteur anonyme
     * non connecté, qui voit alors le prix USD de référence — aucune devise locale à déduire
     * avant la création de son organisation). Jamais la devise de l'abonnement ServiceFlow
     * lui-même (toujours USD/EUR réel côté Paddle, voir `displayPriceFor()`).
     *
     * @return array<int, array<string, mixed>>
     */
    public static function catalog(?string $displayCurrency = null): array
    {
        return array_map(
            fn (self $plan): array => [
                'id' => $plan->value,
                'label' => $plan->label(),
                'monthly_price_usd' => $plan->monthlyPriceUsd(),
                'display_price' => $displayCurrency !== null ? $plan->displayPriceFor($displayCurrency) : null,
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
