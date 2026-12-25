import { KeyRound, Lock, ShieldCheck, Timer } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useLandingLanguage } from '@/lib/landing-i18n';

const TRUST_ICONS: LucideIcon[] = [ShieldCheck, Lock, Timer, KeyRound];

export default function LandingTrust() {
    const { strings } = useLandingLanguage();

    return (
        <section className="border-y bg-card/60">
            <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-6 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
                {strings.trust.items.map((item, index) => {
                    const Icon = TRUST_ICONS[index] ?? ShieldCheck;

                    return (
                        <div
                            key={item.title}
                            className="flex items-start gap-3"
                        >
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-info/10 text-info">
                                <Icon className="size-5" />
                            </span>
                            <div>
                                <h3 className="text-sm font-semibold text-foreground">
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
