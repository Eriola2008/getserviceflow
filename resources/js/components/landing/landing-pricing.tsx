import { Link } from '@inertiajs/react';
import { Tags } from 'lucide-react';
import PricingPlans from '@/components/landing/pricing-plans';
import SectionEyebrow from '@/components/landing/section-eyebrow';
import { Button } from '@/components/ui/button';
import { useLandingLanguage } from '@/lib/landing-i18n';

export default function LandingPricing() {
    const { strings } = useLandingLanguage();
    const copy = strings.pricing;

    return (
        <section id="pricing" className="border-t bg-muted/30 py-20 sm:py-24">
            <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
                <div className="mx-auto max-w-2xl text-center">
                    <div className="flex justify-center">
                        <SectionEyebrow icon={Tags}>
                            {copy.eyebrow}
                        </SectionEyebrow>
                    </div>
                    <h2 className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                        {copy.title}
                    </h2>
                    <p className="mt-4 text-lg text-muted-foreground">
                        {copy.description}
                    </p>
                </div>

                <div className="mt-12">
                    <PricingPlans />
                </div>

                <div className="mt-10 flex justify-center">
                    <Button variant="ghost" asChild>
                        <Link href="/pricing">{copy.comparePageCta}</Link>
                    </Button>
                </div>
            </div>
        </section>
    );
}
