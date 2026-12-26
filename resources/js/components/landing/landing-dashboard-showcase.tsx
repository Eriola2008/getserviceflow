import { LayoutDashboard } from 'lucide-react';
import ProductScreenshotFrame from '@/components/landing/product-screenshot-frame';
import SectionEyebrow from '@/components/landing/section-eyebrow';
import { useLandingLanguage } from '@/lib/landing-i18n';

export default function LandingDashboardShowcase() {
    const { strings } = useLandingLanguage();

    return (
        <section className="relative overflow-hidden py-20 sm:py-24">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-80 bg-gradient-to-b from-info/10 to-transparent"
            />

            <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
                <div className="mx-auto max-w-2xl text-center">
                    <div className="flex justify-center">
                        <SectionEyebrow icon={LayoutDashboard}>
                            {strings.dashboardShowcase.eyebrow}
                        </SectionEyebrow>
                    </div>
                    <h2 className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                        {strings.dashboardShowcase.title}
                    </h2>
                    <p className="mt-4 text-lg text-muted-foreground">
                        {strings.dashboardShowcase.description}
                    </p>
                </div>

                <div className="mx-auto mt-14 max-w-5xl">
                    <ProductScreenshotFrame
                        src="/images/landing/dashboard-screenshot.png"
                        alt={strings.dashboardShowcase.alt}
                        width={1440}
                        height={860}
                    />
                </div>
            </div>
        </section>
    );
}
