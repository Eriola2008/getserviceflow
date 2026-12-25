export type SubscriptionStatusValue =
    | 'none'
    | 'trialing'
    | 'active'
    | 'past_due'
    | 'paused'
    | 'canceled';

export type SubscriptionPlanId = 'starter' | 'growth' | 'pro';

export type BillingSubscription = {
    status: SubscriptionStatusValue;
    plan: SubscriptionPlanId | null;
    current_period_start: string | null;
    current_period_end: string | null;
    trial_ends_at: string | null;
    is_trialing: boolean;
    is_trial_expired: boolean;
    /** Positive = days left, negative = overdue, `null` = no known end date. */
    days_remaining: number | null;
    /** Always displayable — falls back to trial dates before any real payment exists. Display only, never used for expiration reminders. */
    display_period_start: string | null;
    display_period_end: string | null;
    display_days_remaining: number | null;
};

/**
 * Paddle customer portal session URL — only generated server-side once a
 * `paddle_customer_id` exists (i.e. after a confirmed payment), and only when
 * `PADDLE_API_KEY` is configured. `null` means either no subscription yet, or
 * the portal session could not be generated (e.g. no real Paddle account
 * configured in this environment) — never a reason to block the page.
 */
export type ManageSubscriptionUrl = string | null;

export type RenewalDurationMonths = 1 | 3 | 6;

/**
 * Correction explicite (audit permissions, Partie 2.3) : abonnements successifs à durée choisie,
 * un prix Paddle PONCTUEL par durée pour la formule déjà choisie à l'inscription — plus jamais
 * un `price_id` par formule pour un abonnement Paddle récurrent classique.
 */
export type PaddleConfig = {
    ready: boolean;
    client_side_token: string | null;
    /** Keyed by plan id, then by duration (1/3/6) — all 9 prices, not just the current plan's. */
    renewal_price_ids: Record<
        SubscriptionPlanId,
        Record<string, string | null>
    >;
    sandbox: boolean;
    success_url: string;
};

/**
 * Sérialisation de `App\Enums\SubscriptionPlan::catalog()` — source unique des prix/limites,
 * partagée globalement via Inertia (`HandleInertiaRequests`) pour que la page d'accueil et
 * `/pricing` n'aient jamais à dupliquer ces chiffres côté TypeScript.
 */
export type SubscriptionPlanDefinition = {
    id: SubscriptionPlanId;
    label: string;
    monthly_price_usd: number;
    /** Real total charged by Paddle for 1/3/6 months — always `monthly_price_usd * months`, never a discount Paddle doesn't actually give. */
    renewal_prices_usd: Record<string, number>;
    employee_limit: number | null;
    appointments_per_month_limit: number | null;
    has_financial_dashboard: boolean;
    has_full_reports: boolean;
    support_channel: 'email' | 'whatsapp';
    support_response_time: string;
    is_most_popular: boolean;
};
