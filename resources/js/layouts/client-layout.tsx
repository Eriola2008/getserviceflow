import { Link, router, usePage } from '@inertiajs/react';
import { LogOut } from 'lucide-react';
import AppLogoIcon from '@/components/app-logo-icon';
import { Button } from '@/components/ui/button';
import appointments from '@/routes/client/appointments';
import contracts from '@/routes/client/contracts';
import invoices from '@/routes/client/invoices';
import { dashboard, logout } from '@/routes/client';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
    { label: 'Tableau de bord', href: dashboard() },
    { label: 'Missions', href: appointments.index() },
    { label: 'Contrats', href: contracts.index() },
    { label: 'Factures', href: invoices.index() },
];

/**
 * Portail client (demande du porteur du projet, 2026-12-23) : layout entièrement distinct
 * d'`AppLayout` (voir resources/js/app.tsx) — pas de sidebar, pas de lien Dashboard propriétaire,
 * pas de lien Membres de l'équipe, pas d'accès aux autres clients. Un client connecté sur le
 * guard `customer` ne doit avoir AUCUN chemin de navigation vers l'espace propriétaire/équipe.
 */
export default function ClientLayout({ children }: { children: React.ReactNode }) {
    const page = usePage();
    const { auth } = page.props;
    const { url } = page;

    return (
        // Pas de `bg-background` ici (Liquid Glass, 2026-12-24) : laisse le dégradé vivant de
        // `body::before` (app.css) traverser derrière le portail client.
        <div className="min-h-svh">
            <header className="glass-panel rounded-none">
                <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:gap-4 sm:px-6 sm:py-4">
                    <div className="flex items-center gap-2 font-medium">
                        <AppLogoIcon className="size-6" />
                        <span className="hidden sm:inline">Espace client</span>
                    </div>

                    {/* Mobile : passe sur sa propre ligne en dessous (zéro défilement horizontal,
                        jamais de libellé coupé) — desktop : reprend sa place entre le logo et le
                        bouton de déconnexion sur une seule ligne. */}
                    <nav className="order-3 flex w-full flex-wrap items-center justify-center gap-1 sm:order-none sm:w-auto sm:flex-1">
                        {NAV_ITEMS.map((item) => (
                            <Link
                                key={item.label}
                                href={item.href}
                                className={cn(
                                    'shrink-0 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground',
                                    url === item.href.url && 'bg-accent text-foreground',
                                )}
                            >
                                {item.label}
                            </Link>
                        ))}
                    </nav>

                    <div className="flex items-center gap-3">
                        <span className="hidden text-sm text-muted-foreground sm:inline">
                            {auth.customer?.name}
                        </span>
                        <Button
                            variant="outline"
                            size="sm"
                            data-test="client-logout-button"
                            onClick={() => router.post(logout().url)}
                        >
                            <LogOut className="size-4" />
                            <span className="hidden sm:inline">Se déconnecter</span>
                        </Button>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">{children}</main>
        </div>
    );
}
