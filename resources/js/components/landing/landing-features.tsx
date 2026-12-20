import {
    Building2,
    Calendar,
    CheckSquare,
    Camera,
    ClipboardList,
    CreditCard,
    FileText,
    LayoutDashboard,
    Receipt,
    UserRound,
    Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import FeatureCard from '@/components/landing/feature-card';
import SectionEyebrow from '@/components/landing/section-eyebrow';
import type { LandingFeatureIcon } from '@/data/landing-translations';
import { useLandingLanguage } from '@/lib/landing-i18n';

const FEATURE_ICONS: Partial<Record<LandingFeatureIcon, LucideIcon>> = {
    clients: UserRound,
    team: Users,
    scheduling: Calendar,
    contracts: FileText,
    checklists: CheckSquare,
    photos: Camera,
    reports: ClipboardList,
    invoices: Receipt,
    payments: CreditCard,
    dashboard: LayoutDashboard,
    organization: Building2,
};

export default function LandingFeatures() {
    const { strings } = useLandingLanguage();
    const available = strings.features.items.filter((item) => item.available);

    return (
        <section id="features" className="border-t bg-muted/30 py-20 sm:py-24">
            <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
                <div className="max-w-2xl">
                    <SectionEyebrow icon={Users}>{strings.features.eyebrow}</SectionEyebrow>
                    <h2 className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                        {strings.features.title}
                    </h2>
                    <p className="mt-4 text-lg text-muted-foreground">{strings.features.description}</p>
                </div>

                <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2">
                    {available.map((item) => (
                        <FeatureCard
                            key={item.title}
                            icon={FEATURE_ICONS[item.icon] ?? Users}
                            title={item.title}
                            description={item.description}
                            available={item.available}
                            comingSoonLabel={strings.features.comingSoonBadge}
                            spotlight
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}
