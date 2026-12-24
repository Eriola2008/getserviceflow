import type { InertiaLinkProps } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';

export type BreadcrumbItem = {
    title: string;
    href: NonNullable<InertiaLinkProps['href']>;
};

export type NavItem = {
    title: string;
    href: NonNullable<InertiaLinkProps['href']>;
    icon?: LucideIcon | null;
    isActive?: boolean;
    // Barre de navigation mobile du bas (`MobileBottomNav`) : espace très restreint par onglet —
    // un libellé plus court que `title` (utilisé par la sidebar/le menu complet, bien plus large)
    // y est affiché à la place quand il est fourni, jamais tronqué visuellement.
    shortTitle?: string;
};
