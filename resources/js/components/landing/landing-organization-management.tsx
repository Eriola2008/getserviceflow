import { Building2 } from 'lucide-react';
import ProductScreenshotFrame from '@/components/landing/product-screenshot-frame';
import { useLandingLanguage } from '@/lib/landing-i18n';

export default function LandingOrganizationManagement() {
    const { strings } = useLandingLanguage();
    const item = strings.product.items[2];

    return (
        <section className="py-20 sm:py-24">
            <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10">
                <div className="order-2 lg:order-1 lg:col-span-6">
                    <ProductScreenshotFrame
                        src="/images/landing/organization-screenshot.png"
                        alt={item.alt}
                        width={910}
                        height={845}
                    />
                </div>

                <div className="order-1 lg:order-2 lg:col-span-6">
                    <span className="flex size-12 items-center justify-center rounded-xl bg-success/10 text-success">
                        <Building2 className="size-6" />
                    </span>
                    <h2 className="mt-5 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                        {item.title}
                    </h2>
                    <p className="mt-4 text-lg text-muted-foreground">
                        {item.description}
                    </p>
                </div>
            </div>
        </section>
    );
}
