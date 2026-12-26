import type { Auth } from '@/types/auth';
import type { SubscriptionPlanDefinition } from '@/types/billing';
import type { OrganizationSummary } from '@/types/organization';

declare module 'react' {
    interface InputHTMLAttributes<T> {
        passwordrules?: string;
    }
}

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            auth: Auth;
            unreadNotificationsCount: number;
            unreadClientNotificationsCount: number;
            unreadConversationsCount: number;
            vapidPublicKey: string | null;
            sidebarOpen: boolean;
            organization: OrganizationSummary | null;
            subscriptionPlans: SubscriptionPlanDefinition[];
            subscriptionTrialDays: number;
            navCounts: Record<string, number>;
            [key: string]: unknown;
        };
    }
}
