import type { SubscriptionPlanId } from '@/types/billing';

/**
 * Checklist copy for the Billing page plan cards — every line corresponds to a feature that
 * actually exists and works today (never an aspirational/roadmap item). Employee limit, financial
 * dashboard, full reports and support channel/response time mirror `SubscriptionPlan::catalog()`
 * exactly (the real enforced limits); the rest (scheduling, checklists, photos, invoices, email
 * notifications) are already-built ServiceFlow features, not marketing promises.
 */
export const BILLING_PLAN_FEATURES: Record<
    SubscriptionPlanId,
    { included: string[]; excluded: string[] }
> = {
    starter: {
        included: [
            'Up to 2 employees',
            'Unlimited clients',
            'Job scheduling & calendar',
            'Checklists & before/after photos',
            'Invoices & payments',
            'Email notifications',
            'Email support (48h)',
        ],
        excluded: [
            'No financial dashboard',
            'No advanced reports',
            'No WhatsApp support',
        ],
    },
    growth: {
        included: [
            'Up to 10 employees',
            'Unlimited clients',
            'Everything in Starter',
            'Financial dashboard',
            'WhatsApp support (24h)',
        ],
        excluded: ['No full reports'],
    },
    pro: {
        included: [
            'Unlimited employees',
            'Unlimited clients',
            'Everything in Growth',
            'Full reports',
            'Priority WhatsApp support (2h)',
        ],
        excluded: [],
    },
};
