import AppLayoutTemplate from '@/layouts/app/app-sidebar-layout';
import { AppLanguageProvider } from '@/lib/app-i18n';
import type { BreadcrumbItem } from '@/types';

export default function AppLayout({
    breadcrumbs = [],
    children,
}: {
    breadcrumbs?: BreadcrumbItem[];
    children: React.ReactNode;
}) {
    return (
        <AppLanguageProvider>
            <AppLayoutTemplate breadcrumbs={breadcrumbs}>
                {children}
            </AppLayoutTemplate>
        </AppLanguageProvider>
    );
}
