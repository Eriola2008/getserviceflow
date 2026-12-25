import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { useLandingLanguage } from '@/lib/landing-i18n';
import { register } from '@/routes';

export default function LandingFinalCta() {
    const { strings } = useLandingLanguage();

    return (
        <section className="py-20 sm:py-24">
            <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
                <div className="grid grid-cols-1 overflow-hidden rounded-3xl border bg-gradient-to-br from-primary/5 via-info/5 to-success/5 lg:grid-cols-12">
                    <div className="flex flex-col justify-center gap-6 p-10 sm:p-14 lg:col-span-7">
                        <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                            {strings.finalCta.title}
                        </h2>
                        <p className="text-lg text-muted-foreground">
                            {strings.finalCta.description}
                        </p>
                        <div>
                            <Button size="lg" asChild>
                                <Link href={register()}>
                                    {strings.finalCta.cta}
                                </Link>
                            </Button>
                        </div>
                    </div>

                    <div className="relative hidden min-h-80 lg:col-span-5 lg:block">
                        <img
                            src="/images/landing/cleaning-business-owner.jpg"
                            alt={strings.finalCta.photoAlt}
                            width={1200}
                            height={800}
                            loading="lazy"
                            decoding="async"
                            className="absolute inset-0 size-full object-cover"
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}
