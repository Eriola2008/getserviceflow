import { Link, router, usePage } from '@inertiajs/react';
import {
    FileText,
    Home,
    LogOut,
    Menu,
    MessageCircle,
    Receipt,
    User,
    Wrench,
} from 'lucide-react';
import { useState } from 'react';
import { AppearanceToggleDropdown } from '@/components/appearance-toggle-dropdown';
import AppLogoIcon from '@/components/app-logo-icon';
import { AppLanguageToggle } from '@/components/app-language-toggle';
import { ClientNotificationBell } from '@/components/client/client-notification-bell';
import EnableNotificationsPrompt from '@/components/enable-notifications-prompt';
import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import contracts from '@/routes/client/contracts';
import { dashboard, logout } from '@/routes/client';
import appointments from '@/routes/client/appointments';
import conversations from '@/routes/client/conversations';
import invoices from '@/routes/client/invoices';
import messages from '@/routes/client/messages';
import profile from '@/routes/client/profile';
import { store as storeClientPushSubscription } from '@/routes/client/push-subscriptions';
import { AppLanguageProvider, useAppLanguage } from '@/lib/app-i18n';
import { cn } from '@/lib/utils';

// Messagerie directe type Messenger (2026-12-26, distincte de "Messages" ci-dessous qui reste le
// fil par mission) — assez centrale dans l'usage attendu du portail pour mériter un onglet
// principal mobile, jamais relégué dans "More" comme les autres rubriques secondaires.
function useClientNavLinks() {
    const { strings } = useAppLanguage();
    const t = strings.clientNav;

    const sidebarLinks = [
        { key: 'home', label: t.home, href: dashboard(), icon: Home },
        {
            key: 'myServices',
            label: t.myServices,
            href: appointments.index(),
            icon: Wrench,
        },
        {
            key: 'chat',
            label: t.chat,
            href: conversations.index(),
            icon: MessageCircle,
        },
        {
            key: 'messages',
            label: t.messages,
            href: messages.index(),
            icon: MessageCircle,
        },
        {
            key: 'invoices',
            label: t.invoices,
            href: invoices.index(),
            icon: Receipt,
        },
        {
            key: 'contracts',
            label: t.contracts,
            href: contracts.index(),
            icon: FileText,
        },
        { key: 'profile', label: t.profile, href: profile.edit(), icon: User },
    ];

    const mobileTabs = [
        { key: 'home', label: t.home, href: dashboard(), icon: Home },
        {
            key: 'myServices',
            label: t.myServices,
            href: appointments.index(),
            icon: Wrench,
        },
        {
            key: 'chat',
            label: t.chat,
            href: conversations.index(),
            icon: MessageCircle,
        },
        {
            key: 'invoices',
            label: t.invoices,
            href: invoices.index(),
            icon: Receipt,
        },
    ];

    const moreLinks = [
        {
            key: 'messages',
            label: t.messages,
            href: messages.index(),
            icon: MessageCircle,
        },
        {
            key: 'contracts',
            label: t.contracts,
            href: contracts.index(),
            icon: FileText,
        },
        { key: 'profile', label: t.profile, href: profile.edit(), icon: User },
    ];

    return { sidebarLinks, mobileTabs, moreLinks };
}

/**
 * Client portal shell — shares the single unified ServiceFlow palette (Lot 0, 2026-12-25, see
 * `:root` in app.css) with the owner and employee portals, no more scoped `.client-theme`
 * override. Deliberately flat here (no Liquid Glass blur/animated wash) for simplicity and mobile
 * performance — a styling choice independent from color, not a separate palette. Desktop gets a
 * fixed left sidebar (this portal has no admin sidebar to collapse into, so a dedicated one is
 * safe to add here without clashing with anything); mobile keeps a bottom tab bar — never a
 * sidebar stretched/collapsed awkwardly on small screens.
 */
export default function ClientLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <AppLanguageProvider>
            <ClientLayoutContent>{children}</ClientLayoutContent>
        </AppLanguageProvider>
    );
}

function ClientLayoutContent({ children }: { children: React.ReactNode }) {
    const page = usePage();
    const { url } = page;
    const unreadConversationsCount = page.props.unreadConversationsCount;
    const [moreOpen, setMoreOpen] = useState(false);
    const { strings } = useAppLanguage();
    const { sidebarLinks, mobileTabs, moreLinks } = useClientNavLinks();

    const dashboardUrl = dashboard().url;

    // The dashboard's own URL is a PREFIX of every other client-portal route (`/client` vs.
    // `/client/invoices`, etc.) — it must only ever match exactly, or "Home" would stay
    // highlighted active on every other page too.
    const isActive = (href: { url: string }) =>
        href.url === dashboardUrl
            ? url === href.url
            : url === href.url || url.startsWith(`${href.url}/`);

    return (
        <div className="min-h-svh bg-background text-foreground">
            {/* Desktop sidebar */}
            <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-border bg-card lg:flex">
                <div className="flex items-center gap-2 px-6 py-6">
                    <AppLogoIcon className="size-8 rounded-lg" />
                    <span className="text-lg font-bold tracking-tight text-foreground">
                        ServiceFlow
                    </span>
                </div>

                <nav className="flex flex-1 flex-col gap-1 px-3">
                    {sidebarLinks.map((link) => {
                        const Icon = link.icon;
                        const active = isActive(link.href);

                        return (
                            <Link
                                key={link.key}
                                href={link.href}
                                prefetch
                                className={cn(
                                    'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                                    active
                                        ? 'bg-primary text-primary-foreground shadow-sm'
                                        : 'text-foreground/70 hover:bg-secondary hover:text-foreground',
                                )}
                            >
                                <span className="relative shrink-0">
                                    <Icon className="size-5" />
                                    {link.key === 'chat' &&
                                        unreadConversationsCount > 0 && (
                                            <span className="absolute -top-1 -right-1.5 size-2 rounded-full bg-destructive" />
                                        )}
                                </span>
                                {link.label}
                            </Link>
                        );
                    })}
                </nav>

                <div className="border-t border-border p-3">
                    <button
                        type="button"
                        data-test="client-logout-button"
                        onClick={() => router.post(logout().url)}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-destructive hover:bg-destructive/10"
                    >
                        <LogOut className="size-5 shrink-0" />
                        {strings.common.logOut}
                    </button>
                </div>
            </aside>

            {/* Mobile top bar */}
            <header className="sticky top-0 z-20 border-b border-border bg-card/95 backdrop-blur-sm lg:hidden">
                <div className="flex items-center justify-between gap-4 px-4 py-3">
                    <Link
                        href={dashboard()}
                        className="flex items-center gap-2 font-semibold text-foreground"
                    >
                        <AppLogoIcon className="size-7 rounded-md" />
                        <span>ServiceFlow</span>
                    </Link>
                    <div className="flex items-center gap-1">
                        <AppLanguageToggle />
                        <AppearanceToggleDropdown />
                        <ClientNotificationBell />
                    </div>
                </div>
            </header>

            {/* Desktop top bar (just the bell, nav lives in the sidebar) */}
            <div className="sticky top-0 z-10 hidden items-center justify-end gap-1 border-b border-border bg-background/80 px-8 py-3 backdrop-blur-sm lg:flex lg:pl-72">
                <AppLanguageToggle />
                <AppearanceToggleDropdown />
                <ClientNotificationBell />
            </div>

            <main className="px-4 pb-28 lg:pb-12 lg:pl-64">
                <div className="mx-auto w-full max-w-[1100px] py-6 lg:px-8 lg:py-8">
                    {children}
                </div>
            </main>

            {/* Mobile bottom nav */}
            <nav
                data-test="client-bottom-nav"
                className="fixed inset-x-0 bottom-0 z-20 flex border-t border-border bg-card pb-[env(safe-area-inset-bottom)] lg:hidden"
            >
                {mobileTabs.map((tab) => {
                    const active = isActive(tab.href);
                    const Icon = tab.icon;

                    return (
                        <Link
                            key={tab.key}
                            href={tab.href}
                            prefetch
                            className={cn(
                                'flex min-h-16 flex-1 press-scale flex-col items-center justify-center gap-1 text-xs font-medium',
                                active
                                    ? 'text-primary'
                                    : 'text-muted-foreground',
                            )}
                        >
                            <span className="relative">
                                <Icon className="size-5" />
                                {tab.key === 'chat' &&
                                    unreadConversationsCount > 0 && (
                                        <span className="absolute -top-1 -right-1.5 size-2 rounded-full bg-destructive" />
                                    )}
                            </span>
                            <span>{tab.label}</span>
                        </Link>
                    );
                })}

                <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
                    <button
                        type="button"
                        data-test="client-bottom-nav-more"
                        onClick={() => setMoreOpen(true)}
                        className="flex min-h-16 flex-1 press-scale flex-col items-center justify-center gap-1 text-xs font-medium text-muted-foreground"
                    >
                        <Menu className="size-5" />
                        <span>{strings.common.more}</span>
                    </button>
                    <SheetContent
                        side="bottom"
                        className="rounded-t-2xl border-x-0 border-b-0 bg-card"
                    >
                        <SheetHeader>
                            <SheetTitle>{strings.common.more}</SheetTitle>
                        </SheetHeader>
                        <div className="flex flex-col gap-1 px-4 pb-6">
                            {moreLinks.map((link) => {
                                const Icon = link.icon;

                                return (
                                    <SheetClose asChild key={link.key}>
                                        <Link
                                            href={link.href}
                                            className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium hover:bg-secondary"
                                        >
                                            <Icon className="size-5 text-muted-foreground" />
                                            {link.label}
                                        </Link>
                                    </SheetClose>
                                );
                            })}
                            <SheetClose asChild>
                                <button
                                    type="button"
                                    data-test="client-logout-button-mobile"
                                    onClick={() => router.post(logout().url)}
                                    className="flex items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium text-destructive hover:bg-destructive/10"
                                >
                                    <LogOut className="size-5" />
                                    {strings.common.logOut}
                                </button>
                            </SheetClose>
                        </div>
                    </SheetContent>
                </Sheet>
            </nav>

            <EnableNotificationsPrompt
                subscribeUrl={storeClientPushSubscription().url}
            />
        </div>
    );
}
