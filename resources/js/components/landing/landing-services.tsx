import { Wrench } from 'lucide-react';
import SectionEyebrow from '@/components/landing/section-eyebrow';
import { serviceIcon } from '@/lib/service-catalog';
import { useLandingLanguage } from '@/lib/landing-i18n';
import type { LandingServiceCardKey } from '@/data/landing-translations';

/**
 * Only list a key here once a real, exactly-matching photo has been sourced and reviewed (see
 * `public/images/landing/CREDITS.md`) — a missing entry falls back to a clean icon card instead
 * of a mismatched or placeholder photo, by design (porteur du projet, 2026-12-26).
 */
const SERVICE_PHOTOS: Partial<Record<LandingServiceCardKey, string>> = {
    sofa: '/images/landing/service-sofa.jpg',
    rug: '/images/landing/service-rug.jpg',
    windows: '/images/landing/service-windows.jpg',
    house: '/images/landing/service-house.jpg',
    car: '/images/landing/service-car.jpg',
    // carpet, mattress, office: no real exactly-matching free-license photo found after an
    // extensive search (see CREDITS.md) — fall back to a clean icon rather than a mismatched one.
};

const SERVICE_ICON_KEYS: Record<LandingServiceCardKey, string> = {
    sofa: 'sofa',
    carpet: 'carpet',
    mattress: 'mattress',
    rug: 'rug',
    windows: 'window',
    house: 'house',
    office: 'office',
    car: 'car',
};

export default function LandingServices() {
    const { strings } = useLandingLanguage();

    return (
        <section id="services" className="py-20 sm:py-24">
            <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
                <div className="mx-auto max-w-2xl text-center">
                    <div className="flex justify-center">
                        <SectionEyebrow icon={Wrench}>
                            {strings.services.eyebrow}
                        </SectionEyebrow>
                    </div>
                    <h2 className="mt-4 text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
                        {strings.services.title}
                    </h2>
                    <p className="mt-4 text-lg text-muted-foreground sm:text-xl">
                        {strings.services.description}
                    </p>
                </div>

                <div className="mt-14 grid grid-cols-2 items-start gap-6 sm:grid-cols-3 lg:grid-cols-4">
                    {strings.services.items.map((item) => {
                        const photo = SERVICE_PHOTOS[item.key];
                        const Icon = serviceIcon(SERVICE_ICON_KEYS[item.key]);

                        if (!photo) {
                            // Pas de grand rectangle gris en guise de photo manquante (retour
                            // terrain, 2026-12-27) : une carte compacte et assumée, clairement
                            // différente des cartes-photo plutôt qu'un faux emplacement vide.
                            return (
                                <div
                                    key={item.key}
                                    className="flex flex-col items-start gap-3 rounded-3xl border border-info/20 bg-info/[0.07] p-6 backdrop-blur-sm"
                                >
                                    <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-info/15 text-info">
                                        <Icon className="size-5" />
                                    </span>
                                    <div>
                                        <h3 className="font-semibold text-foreground">
                                            {item.title}
                                        </h3>
                                        <p className="mt-1 text-sm text-muted-foreground">
                                            {item.description}
                                        </p>
                                    </div>
                                </div>
                            );
                        }

                        return (
                            <div
                                key={item.key}
                                className="flex flex-col overflow-hidden rounded-3xl border border-white/20 bg-card/70 shadow-lg shadow-black/5 backdrop-blur-xl transition-transform duration-300 hover:-translate-y-1 dark:border-white/10"
                            >
                                <img
                                    src={photo}
                                    alt={item.alt}
                                    width={400}
                                    height={300}
                                    loading="lazy"
                                    decoding="async"
                                    className="aspect-[4/3] w-full object-cover"
                                />
                                <div className="p-5">
                                    <h3 className="font-semibold text-foreground">
                                        {item.title}
                                    </h3>
                                    <p className="mt-1 text-sm text-muted-foreground">
                                        {item.description}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
