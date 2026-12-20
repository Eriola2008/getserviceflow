import type { HTMLAttributes } from 'react';
import { LANDING_LANGUAGES, type LandingLanguage } from '@/data/landing-translations';
import { useLandingLanguage } from '@/lib/landing-i18n';
import { cn } from '@/lib/utils';

const LANGUAGE_LABELS: Record<LandingLanguage, string> = {
    en: 'EN',
    fr: 'FR',
};

export default function LanguageSwitcher({
    className,
    ...props
}: HTMLAttributes<HTMLDivElement>) {
    const { language, setLanguage } = useLandingLanguage();

    return (
        <div
            className={cn('inline-flex items-center gap-0.5 rounded-full bg-muted p-1', className)}
            role="group"
            aria-label="Language"
            {...props}
        >
            {LANDING_LANGUAGES.map((value) => (
                <button
                    key={value}
                    type="button"
                    onClick={() => setLanguage(value)}
                    aria-pressed={language === value}
                    className={cn(
                        'rounded-full px-2.5 py-1 text-xs font-medium transition-colors',
                        language === value
                            ? 'bg-card text-foreground shadow-xs'
                            : 'text-muted-foreground hover:text-foreground',
                    )}
                >
                    {LANGUAGE_LABELS[value]}
                </button>
            ))}
        </div>
    );
}
