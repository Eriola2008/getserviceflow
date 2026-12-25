import { Check, Smartphone } from 'lucide-react';
import PhoneFrame from '@/components/landing/phone-frame';
import SectionEyebrow from '@/components/landing/section-eyebrow';
import { useLandingLanguage } from '@/lib/landing-i18n';

export default function LandingMobile() {
    const { strings } = useLandingLanguage();

    return (
        <section className="relative overflow-hidden border-t py-20 sm:py-24">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-1/2 -z-10 size-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-success/5 blur-3xl"
            />

            <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8">
                <div className="order-2 lg:order-1 lg:col-span-6">
                    <SectionEyebrow icon={Smartphone}>
                        {strings.mobile.eyebrow}
                    </SectionEyebrow>
                    <h2 className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                        {strings.mobile.title}
                    </h2>
                    <p className="mt-4 text-lg text-muted-foreground">
                        {strings.mobile.description}
                    </p>

                    <ul className="mt-6 flex flex-col gap-3">
                        {strings.mobile.bullets.map((bullet) => (
                            <li key={bullet} className="flex items-start gap-3">
                                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-success/10 text-success">
                                    <Check className="size-3.5" />
                                </span>
                                <span className="text-sm text-foreground">
                                    {bullet}
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="order-1 lg:order-2 lg:col-span-6">
                    <PhoneFrame
                        src="/images/landing/mobile-dashboard-screenshot.png"
                        alt={strings.mobile.screenshotAlt}
                    />
                </div>
            </div>
        </section>
    );
}
