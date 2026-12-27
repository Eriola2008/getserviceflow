import { Link, usePage } from '@inertiajs/react';
import { Menu } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AppearanceToggleDropdown } from '@/components/appearance-toggle-dropdown';
import AppLogoFull from '@/components/app-logo-full';
import { LandingLanguageToggle } from '@/components/landing/landing-language-toggle';
import { Button } from '@/components/ui/button';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { useLandingLanguage } from '@/lib/landing-i18n';
import { dashboard, login, register } from '@/routes';
import client from '@/routes/client';
import { cn } from '@/lib/utils';

type NavAnchor = {
    id: string;
    label: string;
};

function scrollToSection(id: string) {
    return (event: React.MouseEvent) => {
        const target = document.getElementById(id);

        // Section absente de la page courante (ex. anchors de la page d'accueil cliqués depuis
        // `/pricing`) : laisser le lien `/#id` naviguer normalement plutôt que de ne rien faire.
        if (!target) {
            return;
        }

        event.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
}

export default function LandingNavbar() {
    const { strings } = useLandingLanguage();
    const { auth } = usePage().props;
    const isAuthenticated = Boolean(auth?.user);
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileOpen, setIsMobileOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 8);
        handleScroll();
        window.addEventListener('scroll', handleScroll, { passive: true });

        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const anchors: NavAnchor[] = [
        { id: 'features', label: strings.nav.features },
        { id: 'benefits', label: strings.nav.benefits },
        { id: 'product', label: strings.nav.product },
        { id: 'pricing', label: strings.nav.pricing },
        { id: 'faq', label: strings.nav.faq },
    ];

    return (
        <header
            className={cn(
                'sticky top-0 z-50 w-full transition-all duration-300',
                isScrolled
                    ? 'border-b border-border/60 bg-background/80 shadow-sm backdrop-blur-md'
                    : 'border-b border-transparent bg-transparent',
            )}
        >
            <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
                <Link href="/" className="flex min-w-0 items-center">
                    <AppLogoFull className="h-7 w-auto sm:h-8" />
                </Link>

                <nav className="hidden items-center gap-1 lg:flex">
                    {anchors.map((anchor) => (
                        <a
                            key={anchor.id}
                            href={`/#${anchor.id}`}
                            onClick={scrollToSection(anchor.id)}
                            className="group relative rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                        >
                            {anchor.label}
                            <span className="absolute inset-x-3 -bottom-0.5 h-px scale-x-0 bg-primary transition-transform duration-200 group-hover:scale-x-100" />
                        </a>
                    ))}
                </nav>

                <div className="hidden items-center gap-3 lg:flex">
                    <LandingLanguageToggle />
                    <AppearanceToggleDropdown />
                    {isAuthenticated ? (
                        <Button size="sm" asChild>
                            <Link href={dashboard()}>
                                {strings.nav.dashboard}
                            </Link>
                        </Button>
                    ) : (
                        <>
                            <Button variant="ghost" size="sm" asChild>
                                <Link href={client.dashboard()}>
                                    {strings.nav.clientPortal}
                                </Link>
                            </Button>
                            <Button variant="ghost" size="sm" asChild>
                                <Link href={login()}>{strings.nav.login}</Link>
                            </Button>
                            <Button size="sm" asChild>
                                <Link href={register()}>
                                    {strings.nav.signUp}
                                </Link>
                            </Button>
                        </>
                    )}
                </div>

                <div className="flex items-center gap-2 lg:hidden">
                    <LandingLanguageToggle />
                    <AppearanceToggleDropdown />
                    <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
                        <SheetTrigger asChild>
                            <Button
                                variant="outline"
                                size="icon"
                                aria-label={strings.nav.openMenu}
                            >
                                <Menu className="size-5" />
                            </Button>
                        </SheetTrigger>
                        <SheetContent
                            side="right"
                            className="w-full p-0 sm:max-w-sm"
                        >
                            <SheetTitle className="sr-only">
                                ServiceFlow
                            </SheetTitle>
                            <SheetDescription className="sr-only">
                                {strings.nav.openMenu}
                            </SheetDescription>

                            <div className="flex items-center border-b p-4">
                                <AppLogoFull className="h-7 w-auto" />
                            </div>

                            <nav className="flex flex-col gap-1 p-4">
                                {anchors.map((anchor) => (
                                    <a
                                        key={anchor.id}
                                        href={`/#${anchor.id}`}
                                        onClick={(event) => {
                                            scrollToSection(anchor.id)(event);
                                            setIsMobileOpen(false);
                                        }}
                                        className="rounded-md px-3 py-3 text-base font-medium text-foreground hover:bg-accent"
                                    >
                                        {anchor.label}
                                    </a>
                                ))}
                            </nav>

                            <div className="mt-auto flex flex-col gap-3 border-t p-4">
                                {isAuthenticated ? (
                                    <Button asChild>
                                        <Link href={dashboard()}>
                                            {strings.nav.dashboard}
                                        </Link>
                                    </Button>
                                ) : (
                                    <>
                                        <Button variant="outline" asChild>
                                            <Link href={client.dashboard()}>
                                                {strings.nav.clientPortal}
                                            </Link>
                                        </Button>
                                        <Button variant="outline" asChild>
                                            <Link href={login()}>
                                                {strings.nav.login}
                                            </Link>
                                        </Button>
                                        <Button asChild>
                                            <Link href={register()}>
                                                {strings.nav.signUp}
                                            </Link>
                                        </Button>
                                    </>
                                )}
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>
            </div>
        </header>
    );
}
