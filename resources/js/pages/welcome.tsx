import { Head } from '@inertiajs/react';
import LandingBenefits from '@/components/landing/landing-benefits';
import LandingContact from '@/components/landing/landing-contact';
import LandingDashboardShowcase from '@/components/landing/landing-dashboard-showcase';
import LandingFaq from '@/components/landing/landing-faq';
import LandingFeatures from '@/components/landing/landing-features';
import LandingFinalCta from '@/components/landing/landing-final-cta';
import LandingFooter from '@/components/landing/landing-footer';
import LandingHero from '@/components/landing/landing-hero';
import LandingMobile from '@/components/landing/landing-mobile';
import LandingNavbar from '@/components/landing/landing-navbar';
import LandingOrganizationManagement from '@/components/landing/landing-organization-management';
import LandingPricing from '@/components/landing/landing-pricing';
import LandingProblems from '@/components/landing/landing-problems';
import LandingProduct from '@/components/landing/landing-product';
import LandingScheduling from '@/components/landing/landing-scheduling';
import LandingServices from '@/components/landing/landing-services';
import LandingTeamManagement from '@/components/landing/landing-team-management';
import LandingTrust from '@/components/landing/landing-trust';
import LandingWorkflow from '@/components/landing/landing-workflow';
import ScrollReveal from '@/components/landing/scroll-reveal';
import {
    LandingLanguageProvider,
    useLandingLanguage,
} from '@/lib/landing-i18n';

function WelcomeHead() {
    const { strings } = useLandingLanguage();

    return (
        <Head title={strings.meta.title}>
            <meta name="description" content={strings.meta.description} />
            <meta name="keywords" content={strings.meta.keywords} />
            <meta property="og:title" content={strings.meta.title} />
            <meta
                property="og:description"
                content={strings.meta.description}
            />
            <meta property="og:type" content="website" />
            <meta property="og:url" content="https://getserviceflow.shop/" />
        </Head>
    );
}

function WelcomeContent() {
    return (
        <>
            <WelcomeHead />

            {/* Pas de `bg-background` ici (Liquid Glass, 2026-12-24) : un fond opaque sur ce
                wrapper plein viewport peindrait par-dessus le dégradé vivant de `body::before`
                (app.css), avant même d'atteindre les cartes en verre plus bas sur la page. */}
            <div className="flex min-h-screen flex-col">
                <LandingNavbar />

                <main className="flex-1">
                    <LandingHero />

                    <LandingServices />

                    <LandingTrust />

                    <ScrollReveal>
                        <LandingProblems />
                    </ScrollReveal>

                    <ScrollReveal>
                        <LandingFeatures />
                    </ScrollReveal>

                    <ScrollReveal>
                        <LandingBenefits />
                    </ScrollReveal>

                    <ScrollReveal>
                        <LandingProduct />
                    </ScrollReveal>

                    <ScrollReveal>
                        <LandingTeamManagement />
                    </ScrollReveal>

                    <ScrollReveal>
                        <LandingOrganizationManagement />
                    </ScrollReveal>

                    <ScrollReveal>
                        <LandingWorkflow />
                    </ScrollReveal>

                    <ScrollReveal>
                        <LandingScheduling />
                    </ScrollReveal>

                    <ScrollReveal>
                        <LandingDashboardShowcase />
                    </ScrollReveal>

                    <ScrollReveal>
                        <LandingMobile />
                    </ScrollReveal>

                    <ScrollReveal>
                        <LandingPricing />
                    </ScrollReveal>

                    <ScrollReveal>
                        <LandingFaq />
                    </ScrollReveal>

                    <ScrollReveal>
                        <LandingContact />
                    </ScrollReveal>

                    <ScrollReveal>
                        <LandingFinalCta />
                    </ScrollReveal>
                </main>

                <LandingFooter />
            </div>
        </>
    );
}

export default function Welcome() {
    return (
        <LandingLanguageProvider>
            <WelcomeContent />
        </LandingLanguageProvider>
    );
}
