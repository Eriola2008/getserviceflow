import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { useLandingLanguage } from '@/lib/landing-i18n';
import { register } from '@/routes';

export default function LandingFinalCta() {
    const { strings } = useLandingLanguage();

    return (
        <section className="py-20 sm:py-24">
            <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
                <div className="flex flex-col items-center gap-6 rounded-3xl border bg-gradient-to-br from-primary/5 via-info/5 to-success/5 p-10 text-center sm:p-14">
                    <h2 className="max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                        {strings.finalCta.title}
                    </h2>
                    <p className="max-w-xl text-lg text-muted-foreground">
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
            </div>
        </section>
    );
}
