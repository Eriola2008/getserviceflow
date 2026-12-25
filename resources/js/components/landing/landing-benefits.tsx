import {
    CheckCircle2,
    LayoutGrid,
    Lock,
    ShieldCheck,
    Sparkles,
    UserPlus,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import SectionEyebrow from '@/components/landing/section-eyebrow';
import { useLandingLanguage } from '@/lib/landing-i18n';

const BENEFIT_ICONS: LucideIcon[] = [LayoutGrid, ShieldCheck, Lock, UserPlus];

export default function LandingBenefits() {
    const { strings } = useLandingLanguage();

    return (
        <section id="benefits" className="py-20 sm:py-24">
            <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8">
                <div className="lg:col-span-5">
                    <SectionEyebrow icon={Sparkles}>
                        {strings.benefits.eyebrow}
                    </SectionEyebrow>
                    <h2 className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                        {strings.benefits.title}
                    </h2>
                    <p className="mt-4 text-lg text-muted-foreground">
                        {strings.benefits.description}
                    </p>

                    <div className="mt-8 flex items-start gap-3 rounded-xl border border-success/30 bg-success/5 p-4">
                        <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success" />
                        <p className="text-sm text-muted-foreground">
                            {strings.benefits.allInOneNote}
                        </p>
                    </div>

                    <div className="mt-8 overflow-hidden rounded-2xl">
                        <img
                            src="/images/landing/cleaning-team-at-work.jpg"
                            alt={strings.benefits.photoAlt}
                            width={1200}
                            height={800}
                            loading="lazy"
                            decoding="async"
                            className="aspect-[4/3] w-full object-cover"
                        />
                    </div>
                </div>

                <div className="lg:col-span-7">
                    <ul className="flex flex-col divide-y divide-border/70 overflow-hidden rounded-2xl border bg-card">
                        {strings.benefits.items.map((item, index) => {
                            const Icon = BENEFIT_ICONS[index] ?? LayoutGrid;

                            return (
                                <li
                                    key={item.title}
                                    className="flex items-start gap-4 p-6"
                                >
                                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-success/10 text-success">
                                        <Icon className="size-5" />
                                    </span>
                                    <div>
                                        <h3 className="font-semibold text-foreground">
                                            {item.title}
                                        </h3>
                                        <p className="mt-1 text-sm text-muted-foreground">
                                            {item.description}
                                        </p>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            </div>
        </section>
    );
}
