import type { HTMLAttributes } from 'react';
import AppLogoIcon from '@/components/app-logo-icon';
import { cn } from '@/lib/utils';

type Props = HTMLAttributes<HTMLSpanElement>;

/**
 * Lockup complet ServiceFlow (icône + texte). Composé à partir de l'icône réellement
 * transparente (`AppLogoIcon`, canal alpha confirmé par inspection des pixels) + texte HTML
 * theme-aware (`text-foreground`) — plus l'ancien raster `logo-full.png` (RGB sans canal alpha,
 * rectangle quasi-blanc totalement opaque, confirmé par inspection des pixels), qui ne
 * fonctionnait que sur fond clair et créait un bloc blanc visible en mode sombre (bug remonté
 * par le porteur du projet, 2026-12-24). `className` contrôle la hauteur de l'icône, comme avec
 * l'ancien composant — même signature d'appel, aucun site d'utilisation à adapter.
 */
export default function AppLogoFull({ className, ...props }: Props) {
    return (
        <span
            className={cn('inline-flex items-center gap-2', className)}
            {...props}
        >
            <AppLogoIcon className="h-full w-auto" />
            <span className="text-lg font-semibold whitespace-nowrap text-foreground sm:text-xl">
                ServiceFlow
            </span>
        </span>
    );
}
