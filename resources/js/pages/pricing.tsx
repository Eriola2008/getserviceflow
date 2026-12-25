import { Head } from '@inertiajs/react';
import { Check, X } from 'lucide-react';
import LandingFooter from '@/components/landing/landing-footer';
import LandingNavbar from '@/components/landing/landing-navbar';
import PricingPlans from '@/components/landing/pricing-plans';
import {
    LandingLanguageProvider,
    useLandingLanguage,
} from '@/lib/landing-i18n';
import { cn } from '@/lib/utils';

function PricingContent() {
    const { strings } = useLandingLanguage();
    const copy = strings.pricing;

    return (
        <>
            <Head title={copy.title}>
                <meta name="description" content={copy.description} />
            </Head>

            {/* Pas de `bg-background` ici (Liquid Glass, 2026-12-24) : un fond opaque sur ce
                wrapper plein viewport peindrait par-dessus le dégradé vivant de `body::before`
                (app.css), avant même d'atteindre les cartes en verre plus bas sur la page. */}
            <div className="flex min-h-screen flex-col">
                <LandingNavbar />

                <main className="flex-1">
                    <section className="py-16 sm:py-20">
                        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
                            <div className="mx-auto max-w-2xl text-center">
                                <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                                    {copy.title}
                                </h1>
                                <p className="mt-4 text-lg text-muted-foreground">
                                    {copy.description}
                                </p>
                            </div>

                            <div className="mt-12">
                                <PricingPlans />
                            </div>
                        </div>
                    </section>

                    <section className="border-t py-16 sm:py-20">
                        <div className="mx-auto w-full max-w-5xl px-4 sm:px-6">
                            <h2 className="text-center text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
                                {copy.comparisonTitle}
                            </h2>

                            {/* Sous 768px : un tableau nécessiterait un défilement horizontal pour voir les
                                colonnes Starter/Growth/Pro (le problème exact de tableaux coupés signalé en
                                Partie 3) — une carte empilée par formule reste entièrement lisible sans défiler. */}
                            <div className="mt-10 hidden overflow-x-auto md:block">
                                <table className="w-full border-collapse text-sm">
                                    <thead>
                                        <tr className="border-b">
                                            <th className="py-3 pr-4 text-left font-medium text-muted-foreground">
                                                &nbsp;
                                            </th>
                                            <th className="px-4 py-3 text-center font-semibold text-foreground">
                                                Starter
                                            </th>
                                            <th className="px-4 py-3 text-center font-semibold text-success">
                                                Growth
                                            </th>
                                            <th className="px-4 py-3 text-center font-semibold text-foreground">
                                                Pro
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {copy.comparisonRows.map((row) => (
                                            <tr
                                                key={row.label}
                                                className="border-b last:border-b-0"
                                            >
                                                <td className="py-3 pr-4 text-foreground">
                                                    {row.label}
                                                </td>
                                                <td className="px-4 py-3 text-center">
                                                    {row.starter ? (
                                                        <Check className="mx-auto size-4 text-success" />
                                                    ) : (
                                                        <X className="mx-auto size-4 text-muted-foreground" />
                                                    )}
                                                </td>
                                                <td className="bg-success/5 px-4 py-3 text-center">
                                                    {row.growth ? (
                                                        <Check className="mx-auto size-4 text-success" />
                                                    ) : (
                                                        <X className="mx-auto size-4 text-muted-foreground" />
                                                    )}
                                                </td>
                                                <td className="px-4 py-3 text-center">
                                                    {row.pro ? (
                                                        <Check className="mx-auto size-4 text-success" />
                                                    ) : (
                                                        <X className="mx-auto size-4 text-muted-foreground" />
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <div className="mt-10 flex flex-col gap-6 md:hidden">
                                {(['Starter', 'Growth', 'Pro'] as const).map(
                                    (planLabel) => {
                                        const key = planLabel.toLowerCase() as
                                            | 'starter'
                                            | 'growth'
                                            | 'pro';

                                        return (
                                            <div
                                                key={planLabel}
                                                className={cn(
                                                    'rounded-xl border p-4',
                                                    key === 'growth'
                                                        ? 'border-success/40 bg-success/5'
                                                        : 'border-border/70',
                                                )}
                                            >
                                                <h3
                                                    className={cn(
                                                        'mb-3 font-semibold',
                                                        key === 'growth'
                                                            ? 'text-success'
                                                            : 'text-foreground',
                                                    )}
                                                >
                                                    {planLabel}
                                                </h3>
                                                <ul className="flex flex-col gap-2.5">
                                                    {copy.comparisonRows.map(
                                                        (row) => (
                                                            <li
                                                                key={row.label}
                                                                className="flex items-center gap-2.5 text-sm"
                                                            >
                                                                {row[key] ? (
                                                                    <Check className="size-4 shrink-0 text-success" />
                                                                ) : (
                                                                    <X className="size-4 shrink-0 text-muted-foreground" />
                                                                )}
                                                                <span
                                                                    className={
                                                                        row[key]
                                                                            ? 'text-foreground'
                                                                            : 'text-muted-foreground line-through'
                                                                    }
                                                                >
                                                                    {row.label}
                                                                </span>
                                                            </li>
                                                        ),
                                                    )}
                                                </ul>
                                            </div>
                                        );
                                    },
                                )}
                            </div>
                        </div>
                    </section>
                </main>

                <LandingFooter />
            </div>
        </>
    );
}

export default function Pricing() {
    return (
        <LandingLanguageProvider>
            <PricingContent />
        </LandingLanguageProvider>
    );
}
