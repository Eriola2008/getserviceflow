import { Link } from '@inertiajs/react';
import { Menu } from 'lucide-react';
import { useSidebar } from '@/components/ui/sidebar';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { useMainNavItems } from '@/hooks/use-main-nav-items';
import { useAppLanguage } from '@/lib/app-i18n';
import { cn } from '@/lib/utils';

const MAX_PRIMARY_TABS = 4;

/**
 * Barre de navigation type app, visible uniquement sur mobile (le Sheet hors-canevas de la
 * sidebar reste la navigation desktop). Reprend les 4 premières rubriques de
 * `useMainNavItems()` (même source que `AppSidebar`, jamais une liste dupliquée) + un bouton
 * « More » qui ouvre le même Sheet que le hamburger de l'en-tête, pour les rubriques restantes.
 */
export function MobileBottomNav() {
    const { isMobile, setOpenMobile } = useSidebar();
    const { isCurrentUrl } = useCurrentUrl();
    const items = useMainNavItems();
    const { strings } = useAppLanguage();

    if (!isMobile) {
        return null;
    }

    const primaryItems = items.slice(0, MAX_PRIMARY_TABS);
    const hasOverflow = items.length > MAX_PRIMARY_TABS;

    return (
        <nav
            data-test="mobile-bottom-nav"
            className="fixed inset-x-0 bottom-0 z-20 flex rounded-none glass-panel border-x-0 border-b-0 pb-[env(safe-area-inset-bottom)]"
        >
            {primaryItems.map((item) => {
                const active = isCurrentUrl(item.href);

                return (
                    <Link
                        key={item.title}
                        href={item.href}
                        prefetch
                        className={cn(
                            'flex min-h-16 flex-1 press-scale flex-col items-center justify-center gap-1 text-xs',
                            active ? 'text-primary' : 'text-muted-foreground',
                        )}
                    >
                        <span className="relative">
                            {item.icon && <item.icon className="size-5" />}
                            {!!item.badge && (
                                <span className="absolute -top-1 -right-1.5 size-2 rounded-full bg-destructive" />
                            )}
                        </span>
                        <span className="truncate px-1">
                            {item.shortTitle ?? item.title}
                        </span>
                    </Link>
                );
            })}

            {hasOverflow && (
                <button
                    type="button"
                    data-test="mobile-bottom-nav-more"
                    onClick={() => setOpenMobile(true)}
                    className="flex min-h-16 flex-1 press-scale flex-col items-center justify-center gap-1 text-xs text-muted-foreground"
                >
                    <Menu className="size-5" />
                    <span>{strings.common.more}</span>
                </button>
            )}
        </nav>
    );
}
