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
    current_period_end: string | null;
    trial_ends_at: string | null;
    is_trialing: boolean;
    is_trial_expired: boolean;
};

/**
 * Paddle customer portal session URL — only generated server-side once a
 * `paddle_customer_id` exists (i.e. after a confirmed payment), and only when
 * `PADDLE_API_KEY` is configured. `null` means either no subscription yet, or
 * the portal session could not be generated (e.g. no real Paddle account
 * configured in this environment) — never a reason to block the page.
 */
export type ManageSubscriptionUrl = string | null;

export type PaddleConfig = {
    ready: boolean;
    client_side_token: string | null;
    price_ids: Record<SubscriptionPlanId, string | null>;
    sandbox: boolean;
};

/**
 * Sérialisation de `App\Enums\SubscriptionPlan::catalog()` — source unique des prix/limites,
 * partagée globalement via Inertia (`HandleInertiaRequests`) pour que la page d'accueil et
 * `/pricing` n'aient jamais à dupliquer ces chiffres côté TypeScript.
 */
/**
 * Équivalent d'affichage indicatif dans la devise de l'organisation (mission de finalisation,
 * devises internationales) — `null` quand aucun prix de référence n'existe pour cette formule
 * dans cette devise (Pro hors USD, CAD). `is_real_paddle_price` distingue un vrai prix de
 * règlement Paddle (USD, EUR) d'un simple équivalent marketing (XOF/XAF/GNF/NGN/GHS) : Paddle ne
 * règle pas ces dernières, l'abonnement reste facturé en USD quel que soit cet affichage.
 */
export type SubscriptionDisplayPrice = {
    amount: number;
    currency: string;
    is_real_paddle_price: boolean;
};

export type SubscriptionPlanDefinition = {
    id: SubscriptionPlanId;
    label: string;
    monthly_price_usd: number;
    display_price: SubscriptionDisplayPrice | null;
    employee_limit: number | null;
    appointments_per_month_limit: number | null;
    has_financial_dashboard: boolean;
    has_full_reports: boolean;
    support_channel: 'email' | 'whatsapp';
    support_response_time: string;
    is_most_popular: boolean;
};
