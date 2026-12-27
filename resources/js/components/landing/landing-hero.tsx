import { Link } from '@inertiajs/react';
import { Building2, ShieldCheck, Users } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import SectionEyebrow from '@/components/landing/section-eyebrow';
import { Button } from '@/components/ui/button';
import { useLandingLanguage } from '@/lib/landing-i18n';
import client from '@/routes/client';
import { register } from '@/routes';

const TRUST_ICONS: LucideIcon[] = [Users, Building2, ShieldCheck];

export default function LandingHero() {
    const { strings } = useLandingLanguage();

    return (
        <section className="relative overflow-hidden">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_1px_1px,var(--color-border)_1px,transparent_0)] [mask-image:radial-gradient(ellipse_70%_60%_at_60%_20%,black_40%,transparent_100%)] bg-[size:28px_28px]"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-24 -z-10 size-[32rem] rounded-full bg-info/15 blur-3xl"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-32 -left-24 -z-10 size-[26rem] rounded-full bg-success/10 blur-3xl"
            />

            <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-12 px-4 py-20 sm:px-6 sm:py-24 lg:grid-cols-12 lg:gap-10 lg:py-32">
                <div className="motion-safe:animate-in motion-safe:duration-700 motion-safe:fade-in motion-safe:slide-in-from-bottom-6 lg:col-span-6">
                    <SectionEyebrow icon={Building2}>
                        {strings.hero.eyebrow}
                    </SectionEyebrow>

                    <h1 className="mt-6 text-5xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-6xl lg:text-[4rem]">
                        {strings.hero.titleBefore}{' '}
                        <span className="relative inline-block whitespace-nowrap">
                            <span className="absolute inset-x-0 bottom-1 h-4 rounded-sm bg-info/25" />
                            <span className="relative">
                                {strings.hero.titleHighlight}
                            </span>
                        </span>{' '}
                        {strings.hero.titleAfter}
                    </h1>

                    <p className="mt-6 max-w-xl text-lg text-muted-foreground sm:text-xl">
                        {strings.hero.description}
                    </p>

                    <div className="mt-10 flex flex-wrap items-center gap-3">
                        <Button
                            size="lg"
                            className="h-[3.25rem] rounded-full px-7 text-base"
                            asChild
                        >
                            <Link href={register()}>
                                {strings.hero.primaryCta}
                            </Link>
                        </Button>
                        <Button
                            size="lg"
                            variant="outline"
                            className="h-[3.25rem] rounded-full border-info/30 bg-info/10 px-7 text-base text-info hover:bg-info/20"
                            asChild
                        >
                            <Link href={client.dashboard()}>
                                {strings.hero.secondaryCta}
                            </Link>
                        </Button>
                    </div>

                    <ul className="mt-10 flex flex-col flex-wrap gap-3 sm:flex-row sm:items-center sm:gap-5">
                        {strings.hero.trust.map((item, index) => {
                            const Icon = TRUST_ICONS[index] ?? Users;

                            return (
                                <li
                                    key={item.label}
                                    className="flex items-center gap-2 text-sm text-muted-foreground"
                                >
                                    <span className="flex size-6 items-center justify-center rounded-full bg-success/10 text-success">
                                        <Icon className="size-3.5" />
                                    </span>
                                    {item.label}
                                </li>
                            );
                        })}
                    </ul>
                </div>

                <div className="motion-safe:animate-in motion-safe:delay-150 motion-safe:duration-700 motion-safe:fade-in motion-safe:slide-in-from-bottom-8 lg:col-span-6">
                    <div className="overflow-hidden rounded-[2rem] border border-white/20 shadow-[0_8px_32px_-8px_rgba(15,23,42,0.18),0_32px_64px_-16px_rgba(15,23,42,0.24)] dark:border-white/10">
                        <img
                            src="/images/landing/hero-cleaner-sofa.jpg"
                            alt={strings.hero.heroPhotoAlt}
                            width={1600}
                            height={1200}
                            loading="eager"
                            decoding="async"
                            className="aspect-[4/3] w-full object-cover"
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}
