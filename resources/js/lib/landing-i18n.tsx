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
    landingTranslations,
    type LandingLanguage,
    type LandingStrings,
} from '@/data/landing-translations';

type LandingLanguageContextValue = {
    language: LandingLanguage;
    setLanguage: (language: LandingLanguage) => void;
    strings: LandingStrings;
};

const LandingLanguageContext =
    createContext<LandingLanguageContextValue | null>(null);

const isLandingLanguage = (value: string | null): value is LandingLanguage =>
    value !== null && (LANDING_LANGUAGES as readonly string[]).includes(value);

const getStoredLanguage = (): LandingLanguage => {
    if (typeof window === 'undefined') {
        return 'en';
    }

    const stored = window.localStorage.getItem(LANDING_LANGUAGE_STORAGE_KEY);

    return isLandingLanguage(stored) ? stored : 'en';
};

export function LandingLanguageProvider({ children }: { children: ReactNode }) {
    const [language, setLanguageState] = useState<LandingLanguage>('en');

    // Lu après le premier rendu (valeur par défaut `en` stable côté serveur/SSR), pour éviter tout
    // flash de contenu différent entre le HTML initial et l'hydratation.
    useEffect(() => {
        setLanguageState(getStoredLanguage());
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

    const value = useMemo<LandingLanguageContextValue>(
        () => ({
            language,
            setLanguage,
            strings: landingTranslations[language],
        }),
        [language],
    );

    return (
        <LandingLanguageContext.Provider value={value}>
            {children}
        </LandingLanguageContext.Provider>
    );
}

export function useLandingLanguage(): LandingLanguageContextValue {
    const context = useContext(LandingLanguageContext);

    if (!context) {
        throw new Error(
            'useLandingLanguage must be used within a LandingLanguageProvider',
        );
    }

    return context;
}
