import { MonitorSmartphone } from 'lucide-react';
import ProductScreenshotFrame from '@/components/landing/product-screenshot-frame';
import SectionEyebrow from '@/components/landing/section-eyebrow';
import { useLandingLanguage } from '@/lib/landing-i18n';

export default function LandingProduct() {
    const { strings } = useLandingLanguage();
    const [dashboard, collaborators, organization] = strings.product.items;

    return (
        <section id="product" className="py-20 sm:py-24">
            <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
                <div className="mx-auto max-w-2xl text-center">
                    <div className="flex justify-center">
                        <SectionEyebrow icon={MonitorSmartphone}>
                            {strings.product.eyebrow}
                        </SectionEyebrow>
                    </div>
                    <h2 className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                        {strings.product.title}
                    </h2>
                    <p className="mt-4 text-lg text-muted-foreground">
                        {strings.product.description}
                    </p>
                </div>

                <div className="relative mx-auto mt-16 max-w-4xl overflow-hidden pb-10 lg:overflow-visible lg:pb-24">
                    <ProductScreenshotFrame
                        src="/images/landing/dashboard-screenshot.png"
                        alt={dashboard.alt}
                        width={1440}
                        height={860}
                        className="relative z-20"
                    />

                    <div className="absolute right-0 -bottom-4 z-10 hidden w-[42%] rotate-2 lg:right-2 lg:-bottom-10 lg:block xl:-right-16 xl:-bottom-16">
                        <ProductScreenshotFrame
                            src="/images/landing/collaborators-screenshot.png"
                            alt={collaborators.alt}
                            width={1440}
                            height={900}
                            showBadge={false}
                        />
                    </div>

                    <div className="absolute -bottom-4 left-0 z-10 hidden w-[32%] -rotate-3 lg:-bottom-10 lg:left-2 lg:block xl:-bottom-16 xl:-left-16">
                        <ProductScreenshotFrame
                            src="/images/landing/organization-screenshot.png"
                            alt={organization.alt}
                            width={910}
                            height={845}
                            showBadge={false}
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}
