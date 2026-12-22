import { Link } from '@inertiajs/react';
import AppLogoFull from '@/components/app-logo-full';
import { useLandingLanguage } from '@/lib/landing-i18n';

function scrollToSection(id: string) {
    return (event: React.MouseEvent) => {
        const target = document.getElementById(id);

        if (!target) {
            return;
        }

        event.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
}

export default function LandingFooter() {
    const { strings } = useLandingLanguage();

    return (
        <footer className="border-t bg-muted/40">
            <div className="h-1 w-full bg-gradient-to-r from-primary via-info to-success/70" />

            <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6">
                <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
                    <div className="lg:col-span-6">
                        <div className="flex items-center">
                            <AppLogoFull className="h-7 w-auto" />
                        </div>
                        <p className="mt-4 max-w-sm text-sm text-muted-foreground">
                            {strings.footer.mission}
                        </p>
                    </div>

                    <div className="grid grid-cols-3 gap-8 lg:col-span-6">
                        <div>
                            <h2 className="text-sm font-semibold text-foreground">
                                {strings.footer.productHeading}
                            </h2>
                            <ul className="mt-4 flex flex-col gap-3">
                                {strings.footer.productLinks.map((link) => (
                                    <li key={link.href}>
                                        <a
                                            href={link.href}
                                            onClick={scrollToSection(link.href.replace('#', ''))}
                                            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                                        >
                                            {link.label}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div>
                            <h2 className="text-sm font-semibold text-foreground">
                                {strings.footer.accountHeading}
                            </h2>
                            <ul className="mt-4 flex flex-col gap-3">
                                {strings.footer.accountLinks.map((link) => (
                                    <li key={link.href}>
                                        <Link
                                            href={link.href}
                                            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                                        >
                                            {link.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div>
                            <h2 className="text-sm font-semibold text-foreground">
                                {strings.footer.legalHeading}
                            </h2>
                            <ul className="mt-4 flex flex-col gap-3">
                                {strings.footer.legalLinks.map((link) => (
                                    <li key={link.href}>
                                        <Link
                                            href={link.href}
                                            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                                        >
                                            {link.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>

                <div className="mt-12 flex flex-col-reverse items-center gap-2 border-t pt-6 sm:flex-row sm:justify-between">
                    <p className="text-xs text-muted-foreground">
                        © {new Date().getFullYear()} {strings.footer.copyright}
                    </p>
                    <div className="flex flex-col items-center gap-1 sm:items-end">
                        <a
                            href="mailto:support@getserviceflow.shop"
                            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                        >
                            {strings.footer.contactEmail}
                        </a>
                        <p className="text-[10px] text-muted-foreground/50">{strings.footer.founderCredit}</p>
                    </div>
                </div>
            </div>
        </footer>
    );
}
