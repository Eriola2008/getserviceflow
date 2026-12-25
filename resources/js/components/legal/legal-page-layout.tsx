import { Head } from '@inertiajs/react';
import { type ReactNode } from 'react';
import LandingFooter from '@/components/landing/landing-footer';
import LandingNavbar from '@/components/landing/landing-navbar';
import { LandingLanguageProvider } from '@/lib/landing-i18n';

type Props = {
    title: string;
    lastUpdated: string;
    children: ReactNode;
};

function LegalPageContent({ title, lastUpdated, children }: Props) {
    return (
        <>
            <Head title={title} />

            {/* Pas de `bg-background` ici (Liquid Glass, 2026-12-24) : laisse le dégradé vivant
                de `body::before` (app.css) traverser derrière les pages légales. */}
            <div className="flex min-h-screen flex-col">
                <LandingNavbar />

                <main className="flex-1">
                    <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 sm:py-20">
                        <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                            {title}
                        </h1>
                        <p className="mt-2 text-sm text-muted-foreground">
                            Last updated: {lastUpdated}
                        </p>

                        <div className="mt-10 flex flex-col gap-6 text-sm leading-relaxed text-muted-foreground sm:text-base [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-foreground [&_li]:ml-5 [&_li]:list-disc [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-2">
                            {children}
                        </div>
                    </div>
                </main>

                <LandingFooter />
            </div>
        </>
    );
}

export default function LegalPageLayout(props: Props) {
    return (
        <LandingLanguageProvider>
            <LegalPageContent {...props} />
        </LandingLanguageProvider>
    );
}
