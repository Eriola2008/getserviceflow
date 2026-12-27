import { cn } from '@/lib/utils';
import { useAppLanguage } from '@/lib/app-i18n';

/**
 * Même sélecteur FR/EN que la page publique (`LandingLanguageToggle`), ici pour le tableau de
 * bord et le portail client — même composant visuel, même choix mémorisé (`useAppLanguage`
 * partage la clé `localStorage` de `useLandingLanguage`).
 */
export function AppLanguageToggle() {
    const { language, setLanguage } = useAppLanguage();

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
                data-test="app-language-fr"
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
                data-test="app-language-en"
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
