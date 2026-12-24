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
            "Jusqu'à 2 employés",
            'Clients illimités',
            'Planning et calendrier des missions',
            'Checklists et photos avant/après',
            'Factures et paiements',
            'Notifications par e-mail',
            'Support e-mail (48h)',
        ],
        excluded: ['Pas de tableau de bord financier', 'Pas de rapports avancés', 'Pas de support WhatsApp'],
    },
    growth: {
        included: [
            "Jusqu'à 10 employés",
            'Clients illimités',
            'Tout ce qui est inclus dans Starter',
            'Tableau de bord financier',
            'Support WhatsApp (24h)',
        ],
        excluded: ['Pas de rapports complets'],
    },
    pro: {
        included: [
            'Employés illimités',
            'Clients illimités',
            'Tout ce qui est inclus dans Growth',
            'Rapports complets',
            'Support WhatsApp prioritaire (2h)',
        ],
        excluded: [],
    },
};
