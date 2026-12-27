import { Activity, Camera, MessageCircle, Receipt } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import SectionEyebrow from '@/components/landing/section-eyebrow';
import { useLandingLanguage } from '@/lib/landing-i18n';

const TRUST_ICONS: LucideIcon[] = [Camera, Receipt, MessageCircle, Activity];

export default function LandingTrust() {
    const { strings } = useLandingLanguage();

    return (
        <section className="border-y border-border/60 bg-muted/30 py-20 sm:py-24">
            <div className="mx-auto w-full max-w-6xl px-4 text-center sm:px-6">
                <div className="flex justify-center">
                    <SectionEyebrow icon={Camera}>
                        {strings.trust.eyebrow}
                    </SectionEyebrow>
                </div>
                <h2 className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                    {strings.trust.title}
                </h2>
                <p className="mx-auto mt-3 max-w-xl text-lg text-muted-foreground">
                    {strings.trust.description}
                </p>
            </div>
            <div className="mx-auto mt-12 grid w-full max-w-6xl grid-cols-1 gap-6 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
                {strings.trust.items.map((item, index) => {
                    const Icon = TRUST_ICONS[index] ?? Camera;

                    return (
                        <div
                            key={item.title}
                            className="flex flex-col items-start gap-3 rounded-3xl border border-white/20 bg-card/70 p-6 text-left shadow-lg shadow-black/5 backdrop-blur-xl dark:border-white/10"
                        >
                            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-info/10 text-info">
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
                        </div>
                    );
                })}
            </div>
        </section>
    );
}
