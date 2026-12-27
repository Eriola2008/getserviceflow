import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { useLandingLanguage } from '@/lib/landing-i18n';
import { register } from '@/routes';

export default function LandingFinalCta() {
    const { strings } = useLandingLanguage();

    return (
        <section className="py-20 sm:py-24">
            <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
                <div className="flex flex-col items-center gap-6 rounded-[2rem] border border-white/20 bg-gradient-to-br from-primary/10 via-info/10 to-success/10 p-10 text-center shadow-lg shadow-black/5 backdrop-blur-xl sm:p-16 dark:border-white/10">
                    <h2 className="max-w-2xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
                        {strings.finalCta.title}
                    </h2>
                    <p className="max-w-xl text-lg text-muted-foreground sm:text-xl">
                        {strings.finalCta.description}
                    </p>
                    <div>
                        <Button
                            size="lg"
                            className="h-[3.25rem] rounded-full px-8 text-base"
                            asChild
                        >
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
