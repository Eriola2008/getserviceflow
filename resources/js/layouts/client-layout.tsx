import { Link, router, usePage } from '@inertiajs/react';
import { FileText, Home, LogOut, Menu, Receipt, User, Wrench } from 'lucide-react';
import { useState } from 'react';
import AppLogoIcon from '@/components/app-logo-icon';
import { ClientNotificationBell } from '@/components/client/client-notification-bell';
import EnableNotificationsPrompt from '@/components/enable-notifications-prompt';
import { Button } from '@/components/ui/button';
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
import invoices from '@/routes/client/invoices';
import profile from '@/routes/client/profile';
import { store as storeClientPushSubscription } from '@/routes/client/push-subscriptions';
import { cn } from '@/lib/utils';

const TABS = [
    { label: 'Home', href: dashboard(), icon: Home },
    { label: 'Jobs', href: appointments.index(), icon: Wrench },
    { label: 'Invoices', href: invoices.index(), icon: Receipt },
];

const MORE_LINKS = [
    { label: 'Contracts', href: contracts.index(), icon: FileText },
    { label: 'Profile', href: profile.edit(), icon: User },
];

/**
 * Portail client refait comme une app (owner request, 2026-12-24) : navigation en bas façon app
 * mobile (Home/Jobs/Invoices/More), jamais le menu du haut cassé en deux lignes qu'il remplace.
 * Visible à toutes les tailles d'écran — le portail client n'a pas de sidebar desktop vers
 * laquelle replier, une barre fixe en bas reste cohérente partout.
 */
export default function ClientLayout({ children }: { children: React.ReactNode }) {
    const page = usePage();
    const { url } = page;
    const [moreOpen, setMoreOpen] = useState(false);

    const isActive = (href: { url: string }) => url === href.url || url.startsWith(`${href.url}/`);

    return (
        // Pas de `bg-background` ici (Liquid Glass, 2026-12-24) : laisse le dégradé vivant de
        // `body::before` (app.css) traverser derrière le portail client.
        <div className="min-h-svh pb-32">
            <header className="glass-panel sticky top-0 z-20 rounded-none">
                <div className="mx-auto flex max-w-2xl items-center justify-between gap-4 px-4 py-3">
                    <Link href={dashboard()} className="flex items-center gap-2 font-medium">
                        <AppLogoIcon className="size-7" />
                        <span>ServiceFlow</span>
                    </Link>
                    <ClientNotificationBell />
                </div>
            </header>

            <main className="mx-auto max-w-2xl px-4 py-6">{children}</main>

            <nav
                data-test="client-bottom-nav"
                className="glass-panel fixed inset-x-0 bottom-0 z-20 mx-auto flex max-w-2xl rounded-none border-x-0 border-b-0 pb-[env(safe-area-inset-bottom)]"
            >
                {TABS.map((tab) => {
                    const active = isActive(tab.href);
                    const Icon = tab.icon;

                    return (
                        <Link
                            key={tab.label}
                            href={tab.href}
                            prefetch
                            className={cn(
                                'press-scale flex min-h-16 flex-1 flex-col items-center justify-center gap-1 text-xs',
                                active ? 'text-primary' : 'text-muted-foreground',
                            )}
                        >
                            <Icon className="size-5" />
                            <span>{tab.label}</span>
                        </Link>
                    );
                })}

                <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
                    <button
                        type="button"
                        data-test="client-bottom-nav-more"
                        onClick={() => setMoreOpen(true)}
                        className="press-scale flex min-h-16 flex-1 flex-col items-center justify-center gap-1 text-xs text-muted-foreground"
                    >
                        <Menu className="size-5" />
                        <span>More</span>
                    </button>
                    <SheetContent side="bottom" className="glass-panel rounded-t-2xl border-x-0 border-b-0">
                        <SheetHeader>
                            <SheetTitle>More</SheetTitle>
                        </SheetHeader>
                        <div className="flex flex-col gap-1 px-4 pb-6">
                            {MORE_LINKS.map((link) => {
                                const Icon = link.icon;

                                return (
                                    <SheetClose asChild key={link.label}>
                                        <Link
                                            href={link.href}
                                            className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium hover:bg-accent"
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
                                    data-test="client-logout-button"
                                    onClick={() => router.post(logout().url)}
                                    className="flex items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-medium text-destructive hover:bg-destructive/10"
                                >
                                    <LogOut className="size-5" />
                                    Log out
                                </button>
                            </SheetClose>
                        </div>
                    </SheetContent>
                </Sheet>
            </nav>

            <EnableNotificationsPrompt subscribeUrl={storeClientPushSubscription().url} />
        </div>
    );
}
