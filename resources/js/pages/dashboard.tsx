import { Head, Link, usePage } from '@inertiajs/react';
import { Building2, UserPlus, Users } from 'lucide-react';
import Heading from '@/components/heading';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { useInitials } from '@/hooks/use-initials';
import { dashboard } from '@/routes';
import { create as createOrganization } from '@/routes/organization';
import { collaborators, edit as editOrganization } from '@/routes/organization';

type ActivityEntry = {
    id: number;
    action: string;
    description: string | null;
    created_at: string;
    user: { id: number; name: string } | null;
};

type Props = {
    stats?: {
        members_count: number;
        pending_invitations_count: number;
    };
    recentActivity?: ActivityEntry[];
};

const ACTIVITY_LABELS: Record<string, string> = {
    'organization.created': "a créé l'organisation",
    'invitation.created': 'a envoyé une invitation',
    'invitation.resent': 'a renvoyé une invitation',
    'invitation.revoked': 'a annulé une invitation',
    'invitation.accepted': 'a rejoint l’organisation',
    'member.role_updated': 'a modifié un rôle',
    'member.deactivated': 'a désactivé un collaborateur',
    'member.reactivated': 'a réactivé un collaborateur',
};

function formatDateTime(value: string): string {
    return new Date(value).toLocaleString('fr-FR', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
    });
}

function EmptyOrganizationState() {
    return (
        <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed py-16 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Building2 className="size-6" />
            </div>
            <div className="space-y-1">
                <h2 className="text-lg font-semibold">
                    Créez votre organisation
                </h2>
                <p className="mx-auto max-w-sm text-sm text-muted-foreground">
                    Vous n'appartenez à aucune organisation pour le moment.
                    Créez la vôtre pour commencer à inviter votre équipe et
                    piloter votre activité.
                </p>
            </div>
            <Button asChild>
                <Link href={createOrganization()}>Créer mon organisation</Link>
            </Button>
        </div>
    );
}

function ActivityRow({ entry }: { entry: ActivityEntry }) {
    const getInitials = useInitials();
    const label = ACTIVITY_LABELS[entry.action] ?? entry.action;

    return (
        <div className="flex items-start gap-3 py-3">
            <Avatar className="size-8 shrink-0">
                <AvatarFallback className="bg-muted text-xs">
                    {entry.user ? getInitials(entry.user.name) : '—'}
                </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
                <p className="text-sm break-words">
                    <span className="font-medium">
                        {entry.user?.name ?? 'Système'}
                    </span>{' '}
                    <span className="text-muted-foreground">{label}</span>
                </p>
                {entry.description && (
                    <p className="truncate text-xs text-muted-foreground">
                        {entry.description}
                    </p>
                )}
                <span className="block text-xs text-muted-foreground sm:hidden">
                    {formatDateTime(entry.created_at)}
                </span>
            </div>
            <span className="hidden shrink-0 text-xs text-muted-foreground sm:block">
                {formatDateTime(entry.created_at)}
            </span>
        </div>
    );
}

export default function Dashboard({ stats, recentActivity = [] }: Props) {
    const { organization } = usePage().props;

    return (
        <>
            <Head title="Tableau de bord" />

            <div className="min-w-0 space-y-8">
                <Heading
                    title={
                        organization
                            ? `Bonjour, bienvenue sur ${organization.name}`
                            : 'Bienvenue sur ServiceFlow'
                    }
                    description={
                        organization
                            ? "Vue d'ensemble de votre organisation"
                            : undefined
                    }
                />

                {!organization ? (
                    <EmptyOrganizationState />
                ) : (
                    <>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <Card className="min-w-0">
                                <CardHeader className="flex flex-row items-center justify-between">
                                    <div className="min-w-0">
                                        <CardDescription>
                                            Collaborateurs actifs
                                        </CardDescription>
                                        <CardTitle className="text-3xl">
                                            {stats?.members_count ?? 0}
                                        </CardTitle>
                                    </div>
                                    <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                                        <Users className="size-5" />
                                    </div>
                                </CardHeader>
                            </Card>

                            <Card className="min-w-0">
                                <CardHeader className="flex flex-row items-center justify-between">
                                    <div className="min-w-0">
                                        <CardDescription>
                                            Invitations en attente
                                        </CardDescription>
                                        <CardTitle className="text-3xl">
                                            {stats?.pending_invitations_count ??
                                                0}
                                        </CardTitle>
                                    </div>
                                    <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-warning/15 text-warning">
                                        <UserPlus className="size-5" />
                                    </div>
                                </CardHeader>
                            </Card>
                        </div>

                        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                            <Card className="min-w-0 lg:col-span-2">
                                <CardHeader>
                                    <CardTitle className="text-base">
                                        Activité récente
                                    </CardTitle>
                                    <CardDescription>
                                        Dernières actions sur votre
                                        organisation
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    {recentActivity.length === 0 ? (
                                        <p className="py-8 text-center text-sm text-muted-foreground">
                                            Aucune activité pour le moment.
                                        </p>
                                    ) : (
                                        <div className="divide-y">
                                            {recentActivity.map((entry) => (
                                                <ActivityRow
                                                    key={entry.id}
                                                    entry={entry}
                                                />
                                            ))}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>

                            <Card className="min-w-0">
                                <CardHeader>
                                    <CardTitle className="text-base">
                                        Actions rapides
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="flex flex-col gap-2">
                                    <Button
                                        variant="outline"
                                        asChild
                                        className="justify-start"
                                    >
                                        <Link href={collaborators()}>
                                            <Users />
                                            Gérer les collaborateurs
                                        </Link>
                                    </Button>
                                    <Button
                                        variant="outline"
                                        asChild
                                        className="justify-start"
                                    >
                                        <Link href={editOrganization()}>
                                            <Building2 />
                                            Paramètres de l'organisation
                                        </Link>
                                    </Button>
                                </CardContent>
                            </Card>
                        </div>
                    </>
                )}
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Tableau de bord',
            href: dashboard(),
        },
    ],
};
