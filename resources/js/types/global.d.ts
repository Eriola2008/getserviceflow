import type { Auth } from '@/types/auth';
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
            sidebarOpen: boolean;
            organization: OrganizationSummary | null;
            [key: string]: unknown;
        };
    }
}
