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
                    <h2 className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                        {strings.services.title}
                    </h2>
                    <p className="mt-4 text-lg text-muted-foreground">
                        {strings.services.description}
                    </p>
                </div>

                <div className="mt-12 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
                    {strings.services.items.map((item) => {
                        const photo = SERVICE_PHOTOS[item.key];
                        const Icon = serviceIcon(SERVICE_ICON_KEYS[item.key]);

                        return (
                            <div
                                key={item.key}
                                className="flex flex-col overflow-hidden rounded-2xl border bg-card"
                            >
                                {photo ? (
                                    <img
                                        src={photo}
                                        alt={item.alt}
                                        width={400}
                                        height={300}
                                        loading="lazy"
                                        decoding="async"
                                        className="aspect-[4/3] w-full object-cover"
                                    />
                                ) : (
                                    <div className="flex aspect-[4/3] w-full items-center justify-center bg-muted">
                                        <Icon className="size-10 text-muted-foreground" />
                                    </div>
                                )}
                                <div className="p-4">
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
