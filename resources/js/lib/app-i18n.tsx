import {
    createContext,
    useContext,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from 'react';
import {
    LANDING_LANGUAGE_STORAGE_KEY,
    LANDING_LANGUAGES,
    type LandingLanguage,
} from '@/data/landing-translations';
import { appTranslations, type AppStrings } from '@/data/app-translations';

/**
 * Décision du porteur du projet (2026-12-27) : le choix FR/EN fait sur la page d'accueil pilote
 * tout le reste du site — jamais un second sélecteur indépendant. Réutilise volontairement la
 * MÊME clé `localStorage` que `landing-i18n.tsx` (`LANDING_LANGUAGE_STORAGE_KEY`) : un seul
 * stockage, lu ici comme là-bas, sans aucun changement backend/cookie nécessaire.
 */
type AppLanguageContextValue = {
    language: LandingLanguage;
    setLanguage: (language: LandingLanguage) => void;
    strings: AppStrings;
};

const AppLanguageContext = createContext<AppLanguageContextValue | null>(null);

const isLandingLanguage = (value: string | null): value is LandingLanguage =>
    value !== null && (LANDING_LANGUAGES as readonly string[]).includes(value);

const getStoredLanguage = (): LandingLanguage => {
    if (typeof window === 'undefined') {
        return 'fr';
    }

    const stored = window.localStorage.getItem(LANDING_LANGUAGE_STORAGE_KEY);

    return isLandingLanguage(stored) ? stored : 'fr';
};

export function AppLanguageProvider({ children }: { children: ReactNode }) {
    const [language, setLanguageState] = useState<LandingLanguage>('fr');

    // Lu après le premier rendu (valeur stable côté serveur `fr`) — même raison que
    // `LandingLanguageProvider` : éviter un flash de contenu entre le HTML initial et
    // l'hydratation.
    useEffect(() => {
        setLanguageState(getStoredLanguage());
    }, []);

    // Un changement de langue fait depuis une AUTRE page/onglet (`storage` event) doit aussi
    // mettre à jour cette instance — sans quoi deux onglets ouverts (ex: page d'accueil + portail
    // client) pourraient afficher deux langues différentes après un changement dans l'un des
    // deux.
    useEffect(() => {
        function handleStorage(event: StorageEvent) {
            if (
                event.key === LANDING_LANGUAGE_STORAGE_KEY &&
                isLandingLanguage(event.newValue)
            ) {
                setLanguageState(event.newValue);
            }
        }

        window.addEventListener('storage', handleStorage);

        return () => window.removeEventListener('storage', handleStorage);
    }, []);

    useEffect(() => {
        const previousLang = document.documentElement.lang;
        document.documentElement.lang = language;

        return () => {
            document.documentElement.lang = previousLang;
        };
    }, [language]);

    const setLanguage = (next: LandingLanguage): void => {
        setLanguageState(next);
        window.localStorage.setItem(LANDING_LANGUAGE_STORAGE_KEY, next);
    };

    const value = useMemo<AppLanguageContextValue>(
        () => ({
            language,
            setLanguage,
            strings: appTranslations[language],
        }),
        [language],
    );

    return (
        <AppLanguageContext.Provider value={value}>
            {children}
        </AppLanguageContext.Provider>
    );
}

export function useAppLanguage(): AppLanguageContextValue {
    const context = useContext(AppLanguageContext);

    if (!context) {
        throw new Error(
            'useAppLanguage must be used within an AppLanguageProvider',
        );
    }

    return context;
}
