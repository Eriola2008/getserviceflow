import { Check, Monitor, Moon, Sun } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { Appearance } from '@/hooks/use-appearance';
import { useAppearance } from '@/hooks/use-appearance';

const OPTIONS: { value: Appearance; icon: LucideIcon; label: string }[] = [
    { value: 'light', icon: Sun, label: 'Light' },
    { value: 'dark', icon: Moon, label: 'Dark' },
    { value: 'system', icon: Monitor, label: 'System' },
];

/**
 * Sélecteur Clair/Sombre/Système compact pour les en-têtes (demande du porteur du projet,
 * 2026-12-26 : "pas un bouton décoratif", doit changer l'interface tout de suite). Partage le
 * même `useAppearance()` que `AppearanceToggleTab` (Paramètres > Apparence) — un store externe
 * unique (`useSyncExternalStore`), donc les deux restent automatiquement synchronisés sans code
 * supplémentaire : changer ici met à jour Paramètres, et inversement.
 */
export function AppearanceToggleDropdown() {
    const { appearance, resolvedAppearance, updateAppearance } =
        useAppearance();

    const TriggerIcon =
        appearance === 'system'
            ? Monitor
            : resolvedAppearance === 'dark'
              ? Moon
              : Sun;

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Change appearance"
                    data-test="appearance-toggle"
                >
                    <TriggerIcon className="size-5" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                {OPTIONS.map(({ value, icon: Icon, label }) => (
                    <DropdownMenuItem
                        key={value}
                        onClick={() => updateAppearance(value)}
                        data-test={`appearance-option-${value}`}
                    >
                        <Icon className="size-4" />
                        {label}
                        {appearance === value && (
                            <Check className="ml-auto size-4" />
                        )}
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
