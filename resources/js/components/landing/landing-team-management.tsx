import { Users } from 'lucide-react';
import ProductScreenshotFrame from '@/components/landing/product-screenshot-frame';
import { useLandingLanguage } from '@/lib/landing-i18n';

export default function LandingTeamManagement() {
    const { strings } = useLandingLanguage();
    const item = strings.product.items[1];

    return (
        <section className="border-t bg-muted/30 py-20 sm:py-24">
            <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10">
                <div className="lg:col-span-5">
                    <span className="flex size-12 items-center justify-center rounded-xl bg-info/10 text-info">
                        <Users className="size-6" />
                    </span>
                    <h2 className="mt-5 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                        {item.title}
                    </h2>
                    <p className="mt-4 text-lg text-muted-foreground">
                        {item.description}
                    </p>
                </div>

                <div className="lg:col-span-7">
                    <ProductScreenshotFrame
                        src="/images/landing/collaborators-screenshot.png"
                        alt={item.alt}
                        width={1440}
                        height={900}
                    />
                </div>
            </div>
        </section>
    );
}
