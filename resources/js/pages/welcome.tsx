import { Head, Link, usePage } from '@inertiajs/react';
import { Building2, ClipboardCheck, Users } from 'lucide-react';
import AppLogoIcon from '@/components/app-logo-icon';
import { Button } from '@/components/ui/button';
import { dashboard, login, register } from '@/routes';

const FEATURES = [
    {
        icon: Users,
        title: 'Équipe et collaborateurs',
        description:
            'Invitez votre équipe, attribuez des rôles clairs (propriétaire, manager, employé) et gardez le contrôle sur qui accède à quoi.',
    },
    {
        icon: Building2,
        title: 'Une organisation, un espace isolé',
        description:
            'Les données de votre entreprise restent strictement séparées de celles des autres organisations sur ServiceFlow.',
    },
    {
        icon: ClipboardCheck,
        title: 'Conçu pour le nettoyage professionnel',
        description:
            'Clients, planning, interventions et rapports : une plateforme pensée pour remplacer Excel, WhatsApp et les cahiers papier.',
    },
];

export default function Welcome() {
    const { auth } = usePage().props;

    return (
        <>
            <Head title="ServiceFlow — Gérez votre entreprise de nettoyage" />

            <div className="flex min-h-screen flex-col bg-background">
                <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-4 py-6 sm:px-6">
                    <div className="flex min-w-0 items-center gap-2">
                        <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-brand text-brand-foreground">
                            <AppLogoIcon className="size-5 fill-current" />
                        </div>
                        <span className="hidden text-lg font-semibold sm:inline">
                            ServiceFlow
                        </span>
                    </div>

                    <nav className="flex shrink-0 items-center gap-1 sm:gap-3">
                        {auth.user ? (
                            <Button asChild size="sm" className="sm:h-9 sm:px-4 sm:text-sm">
                                <Link href={dashboard()}>Tableau de bord</Link>
                            </Button>
                        ) : (
                            <>
                                <Button
                                    variant="ghost"
                                    asChild
                                    size="sm"
                                    className="sm:h-9 sm:px-4 sm:text-sm"
                                >
                                    <Link href={login()}>Se connecter</Link>
                                </Button>
                                <Button asChild size="sm" className="sm:h-9 sm:px-4 sm:text-sm">
                                    <Link href={register()}>
                                        Créer un compte
                                    </Link>
                                </Button>
                            </>
                        )}
                    </nav>
                </header>

                <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center px-6 py-16 text-center">
                    <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
                        Pilotez votre entreprise de nettoyage, sans Excel ni
                        WhatsApp
                    </h1>
                    <p className="mt-6 max-w-xl text-lg text-muted-foreground">
                        ServiceFlow centralise vos clients, votre équipe et vos
                        interventions dans un seul espace de travail sécurisé,
                        pensé pour les entreprises de services.
                    </p>

                    <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                        <Button size="lg" asChild>
                            <Link href={register()}>
                                Créer mon organisation
                            </Link>
                        </Button>
                        <Button size="lg" variant="outline" asChild>
                            <Link href={login()}>J'ai déjà un compte</Link>
                        </Button>
                    </div>

                    <div className="mt-20 grid w-full gap-6 sm:grid-cols-3">
                        {FEATURES.map((feature) => (
                            <div
                                key={feature.title}
                                className="flex flex-col items-center gap-3 rounded-xl border bg-card p-6 text-left"
                            >
                                <div className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                                    <feature.icon className="size-5" />
                                </div>
                                <h2 className="font-semibold">
                                    {feature.title}
                                </h2>
                                <p className="text-sm text-muted-foreground">
                                    {feature.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </main>

                <footer className="border-t py-6 text-center text-sm text-muted-foreground">
                    © {new Date().getFullYear()} ServiceFlow
                </footer>
            </div>
        </>
    );
}
