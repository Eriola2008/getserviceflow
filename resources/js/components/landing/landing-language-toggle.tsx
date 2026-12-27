import { cn } from '@/lib/utils';
import { useLandingLanguage } from '@/lib/landing-i18n';

/**
 * Sélecteur FR/EN visible de la page publique (porteur du projet, 2026-12-27) — même esprit que
 * `AppearanceToggleDropdown` à côté duquel il vit dans la nav : pas un bouton décoratif, le choix
 * change la page tout de suite et reste mémorisé (`useLandingLanguage`, déjà persisté en
 * `localStorage`). Volontairement un interrupteur à 2 options toujours visibles plutôt qu'un menu
 * déroulant — il n'y a que deux langues, pas besoin de les cacher derrière un clic.
 */
export function LandingLanguageToggle() {
    const { language, setLanguage } = useLandingLanguage();

    return (
        <div
            className="flex items-center rounded-full border border-border/60 bg-muted/50 p-0.5 text-xs font-semibold"
            role="group"
            aria-label="Language"
        >
            <button
                type="button"
                onClick={() => setLanguage('fr')}
                aria-pressed={language === 'fr'}
                data-test="landing-language-fr"
                className={cn(
                    'rounded-full px-2.5 py-1 transition-colors',
                    language === 'fr'
                        ? 'bg-background text-foreground shadow-sm'
                        : 'text-muted-foreground hover:text-foreground',
                )}
            >
                FR
            </button>
            <button
                type="button"
                onClick={() => setLanguage('en')}
                aria-pressed={language === 'en'}
                data-test="landing-language-en"
                className={cn(
                    'rounded-full px-2.5 py-1 transition-colors',
                    language === 'en'
                        ? 'bg-background text-foreground shadow-sm'
                        : 'text-muted-foreground hover:text-foreground',
                )}
            >
                EN
            </button>
        </div>
    );
}
