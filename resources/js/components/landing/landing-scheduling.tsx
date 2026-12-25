import { Calendar } from 'lucide-react';
import ProductScreenshotFrame from '@/components/landing/product-screenshot-frame';
import { useLandingLanguage } from '@/lib/landing-i18n';

export default function LandingScheduling() {
    const { strings } = useLandingLanguage();
    const item = strings.product.items[3];

    return (
        <section className="py-20 sm:py-24">
            <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10">
                <div className="order-2 lg:order-1 lg:col-span-7">
                    <ProductScreenshotFrame
                        src="/images/landing/calendar-screenshot.png"
                        alt={item.alt}
                        width={1440}
                        height={900}
                    />
                </div>

                <div className="order-1 lg:order-2 lg:col-span-5">
                    <span className="flex size-12 items-center justify-center rounded-xl bg-info/10 text-info">
                        <Calendar className="size-6" />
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
