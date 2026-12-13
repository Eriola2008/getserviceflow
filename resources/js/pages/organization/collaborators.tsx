import { Head, usePage } from '@inertiajs/react';
import Heading from '@/components/heading';
import { InvitationRowActions } from '@/components/organization/invitation-row-actions';
import { InviteCollaboratorDialog } from '@/components/organization/invite-collaborator-dialog';
import { MemberRowActions } from '@/components/organization/member-row-actions';
import {
    InvitationStatusBadge,
    MemberStatusBadge,
    RoleBadge,
} from '@/components/organization/status-badges';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useInitials } from '@/hooks/use-initials';
import { collaborators, edit } from '@/routes/organization';
import type { OrganizationInvitation, OrganizationMember } from '@/types';

type Props = {
    members: OrganizationMember[];
    invitations: OrganizationInvitation[];
};

function formatDate(value: string | null): string {
    if (!value) {
        return '—';
    }

    return new Date(value).toLocaleDateString('fr-FR');
}

function MemberIdentity({ member }: { member: OrganizationMember }) {
    const getInitials = useInitials();

    return (
        <div className="flex items-center gap-3">
            <Avatar className="h-8 w-8">
                <AvatarFallback className="bg-muted text-xs font-medium">
                    {getInitials(member.user.name)}
                </AvatarFallback>
            </Avatar>
            <div className="grid text-left text-sm leading-tight">
                <span className="truncate font-medium">{member.user.name}</span>
                <span className="truncate text-xs text-muted-foreground">
                    {member.user.email}
                </span>
            </div>
        </div>
    );
}

export default function Collaborators({ members, invitations }: Props) {
    const { organization } = usePage().props;
    const pendingInvitations = invitations.filter(
        (invitation) => invitation.status === 'pending',
    );
    const pastInvitations = invitations.filter(
        (invitation) => invitation.status !== 'pending',
    );

    return (
        <>
            <Head title="Collaborateurs" />

            <div className="space-y-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <Heading
                        title="Collaborateurs"
                        description={
                            organization
                                ? `Membres et invitations de ${organization.name}`
                                : undefined
                        }
                    />
                    <InviteCollaboratorDialog />
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Membres</CardTitle>
                        <CardDescription>
                            {members.length} collaborateur
                            {members.length > 1 ? 's' : ''} dans cette
                            organisation
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="px-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="pl-6">Nom</TableHead>
                                    <TableHead>Statut</TableHead>
                                    <TableHead>Poste</TableHead>
                                    <TableHead>Ajouté le</TableHead>
                                    <TableHead className="pr-6 text-right">
                                        Rôle / Actions
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {members.length === 0 && (
                                    <TableRow>
                                        <TableCell
                                            colSpan={5}
                                            className="h-24 text-center text-muted-foreground"
                                        >
                                            Aucun membre pour le moment.
                                        </TableCell>
                                    </TableRow>
                                )}
                                {members.map((member) => (
                                    <TableRow key={member.id}>
                                        <TableCell className="pl-6">
                                            <MemberIdentity member={member} />
                                        </TableCell>
                                        <TableCell>
                                            <MemberStatusBadge
                                                status={member.status}
                                            />
                                        </TableCell>
                                        <TableCell className="text-muted-foreground">
                                            {member.job_title ?? '—'}
                                        </TableCell>
                                        <TableCell className="text-muted-foreground">
                                            {formatDate(member.joined_at)}
                                        </TableCell>
                                        <TableCell className="pr-6">
                                            <div className="flex items-center justify-end gap-2">
                                                {!member.can.update_role && (
                                                    <RoleBadge
                                                        role={member.role}
                                                    />
                                                )}
                                                <MemberRowActions
                                                    member={member}
                                                />
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Invitations en attente</CardTitle>
                        <CardDescription>
                            {pendingInvitations.length} invitation
                            {pendingInvitations.length > 1 ? 's' : ''} non
                            encore acceptée
                            {pendingInvitations.length > 1 ? 's' : ''}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="px-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="pl-6">
                                        E-mail
                                    </TableHead>
                                    <TableHead>Rôle</TableHead>
                                    <TableHead>Statut</TableHead>
                                    <TableHead>Expire le</TableHead>
                                    <TableHead className="pr-6 text-right">
                                        Actions
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {pendingInvitations.length === 0 && (
                                    <TableRow>
                                        <TableCell
                                            colSpan={5}
                                            className="h-24 text-center text-muted-foreground"
                                        >
                                            Aucune invitation en attente.
                                        </TableCell>
                                    </TableRow>
                                )}
                                {pendingInvitations.map((invitation) => (
                                    <TableRow key={invitation.id}>
                                        <TableCell className="pl-6">
                                            {invitation.email}
                                        </TableCell>
                                        <TableCell>
                                            <RoleBadge role={invitation.role} />
                                        </TableCell>
                                        <TableCell>
                                            <InvitationStatusBadge
                                                status={invitation.status}
                                            />
                                        </TableCell>
                                        <TableCell className="text-muted-foreground">
                                            {formatDate(invitation.expires_at)}
                                        </TableCell>
                                        <TableCell className="pr-6 text-right">
                                            <InvitationRowActions
                                                invitation={invitation}
                                            />
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

                {pastInvitations.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Historique des invitations</CardTitle>
                        </CardHeader>
                        <CardContent className="px-0">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="pl-6">
                                            E-mail
                                        </TableHead>
                                        <TableHead>Rôle</TableHead>
                                        <TableHead className="pr-6">
                                            Statut
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {pastInvitations.map((invitation) => (
                                        <TableRow key={invitation.id}>
                                            <TableCell className="pl-6">
                                                {invitation.email}
                                            </TableCell>
                                            <TableCell>
                                                <RoleBadge
                                                    role={invitation.role}
                                                />
                                            </TableCell>
                                            <TableCell className="pr-6">
                                                <InvitationStatusBadge
                                                    status={invitation.status}
                                                />
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                )}
            </div>
        </>
    );
}

Collaborators.layout = {
    breadcrumbs: [
        { title: 'Organisation', href: edit() },
        { title: 'Collaborateurs', href: collaborators() },
    ],
};
