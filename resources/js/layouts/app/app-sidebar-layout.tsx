import { usePage, usePoll } from '@inertiajs/react';
import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { AppSidebarHeader } from '@/components/app-sidebar-header';
import EnableNotificationsPrompt from '@/components/enable-notifications-prompt';
import { InstallAppPrompt } from '@/components/install-app-prompt';
import { MobileBottomNav } from '@/components/mobile-bottom-nav';
import { store as storePushSubscription } from '@/routes/push-subscriptions';
import type { AppLayoutProps } from '@/types';

export default function AppSidebarLayout({
    children,
    breadcrumbs = [],
}: AppLayoutProps) {
    const { url } = usePage();

    // Correctif de précision (2026-12-25) : badges de sidebar ("du nouveau") rafraîchis sans
    // rechargement manuel — un seul poll global ici (jamais un par page) pour éviter les requêtes
    // dupliquées ; chaque page concernée (Jobs, Checklists, Payments, Factures) peut en plus
    // rafraîchir son propre contenu via son propre `usePoll` ciblé.
    usePoll(20000, { only: ['navCounts', 'unreadNotificationsCount'] });

    return (
        <AppShell variant="sidebar">
            <AppSidebar />
            <AppContent variant="sidebar" className="min-w-0 overflow-x-clip">
                <AppSidebarHeader breadcrumbs={breadcrumbs} />
                {/* `key={url}` force un remount à chaque navigation Inertia, ce qui relance
                    `animate-page-in` (fondu discret, jamais de décalage de position) pour une
                    transition de page fluide sans toucher au contenu lui-même. */}
                <div
                    key={url}
                    className="mx-auto w-full max-w-6xl flex-1 animate-page-in px-4 pt-6 pb-24 md:px-8 md:py-8"
                >
                    {children}
                </div>
            </AppContent>
            <MobileBottomNav />
            <InstallAppPrompt />
            <EnableNotificationsPrompt
                subscribeUrl={storePushSubscription().url}
            />
        </AppShell>
    );
}
