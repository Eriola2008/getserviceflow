import { Bell, FileSignature, MessageCircle, Rocket } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import ComingSoonCard from '@/components/landing/coming-soon-card';
import SectionEyebrow from '@/components/landing/section-eyebrow';
import type { LandingFeatureIcon } from '@/data/landing-translations';
import { useLandingLanguage } from '@/lib/landing-i18n';

const ICONS: Partial<Record<LandingFeatureIcon, LucideIcon>> = {
    notifications: Bell,
    quotes: FileSignature,
    automation: MessageCircle,
};

export default function LandingComingSoon() {
    const { strings } = useLandingLanguage();
    const upcoming = strings.features.items.filter((item) => !item.available);

    return (
        <section className="border-t py-20 sm:py-24">
            <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
                <div className="mx-auto max-w-2xl text-center">
                    <div className="flex justify-center">
                        <SectionEyebrow icon={Rocket}>{strings.comingSoon.eyebrow}</SectionEyebrow>
                    </div>
                    <h2 className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                        {strings.comingSoon.title}
                    </h2>
                    <p className="mt-4 text-lg text-muted-foreground">{strings.comingSoon.description}</p>
                </div>

                <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {upcoming.map((item, index) => (
                        <ComingSoonCard
                            key={item.title}
                            icon={ICONS[item.icon] ?? Rocket}
                            title={item.title}
                            description={item.description}
                            badgeLabel={strings.features.comingSoonBadge}
                            accentIndex={index}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}
