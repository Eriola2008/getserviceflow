import { Link } from '@inertiajs/react';
import { AppearanceToggleDropdown } from '@/components/appearance-toggle-dropdown';
import AppLogoIcon from '@/components/app-logo-icon';
import { AppLanguageToggle } from '@/components/app-language-toggle';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { NotificationBell } from '@/components/notification-bell';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import type { BreadcrumbItem as BreadcrumbItemType } from '@/types';

export function AppSidebarHeader({
    breadcrumbs = [],
}: {
    breadcrumbs?: BreadcrumbItemType[];
}) {
    return (
        <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center justify-between gap-2 rounded-none glass-panel px-6 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 md:px-4">
            <div className="flex items-center gap-2">
                <SidebarTrigger
                    className="-ml-1"
                    data-test="sidebar-hamburger"
                />
                {/* Logo visible à côté du bouton menu uniquement sur mobile (comme
                    Facebook/WhatsApp) : sur desktop, le logo est déjà affiché en permanence dans
                    l'en-tête de la sidebar elle-même (`AppSidebar`), jamais dupliqué ici. */}
                <Link
                    href={dashboard()}
                    className="flex items-center md:hidden"
                    aria-label="ServiceFlow"
                >
                    <AppLogoIcon className="size-7" />
                </Link>
                <Breadcrumbs breadcrumbs={breadcrumbs} />
            </div>

            <div className="flex items-center gap-1">
                <AppLanguageToggle />
                <AppearanceToggleDropdown />
                <NotificationBell />
            </div>
        </header>
    );
}
