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
import { useOrganizationTimezone } from '@/hooks/use-organization-timezone';
import { formatOrgDate } from '@/lib/datetime';
import { formatPlanUsage } from '@/lib/plan-limits';
import { collaborators, edit } from '@/routes/organization';
import type { OrganizationInvitation, OrganizationMember } from '@/types';

type Props = {
    members: OrganizationMember[];
    invitations: OrganizationInvitation[];
    employeeLimit: number | null;
    employeesUsed: number;
};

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

function formatJoinedAt(value: string | null, timezone: string): string {
    return value ? formatOrgDate(value, timezone) : '—';
}

export default function Collaborators({
    members,
    invitations,
    employeeLimit,
    employeesUsed,
}: Props) {
    const timezone = useOrganizationTimezone();
    const { organization } = usePage().props;
    const pendingInvitations = invitations.filter(
        (invitation) => invitation.status === 'pending',
    );
    const pastInvitations = invitations.filter(
        (invitation) => invitation.status !== 'pending',
    );

    return (
        <>
            <Head title="Team members" />

            <div className="space-y-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <Heading
                            title="Team members"
                            description={
                                organization
                                    ? `Members and invitations for ${organization.name}`
                                    : undefined
                            }
                        />
                        <p
                            className="mt-1 text-sm text-muted-foreground"
                            data-test="employee-limit-usage"
                        >
                            {formatPlanUsage(
                                employeesUsed,
                                employeeLimit,
                                'employees used on your current plan',
                            )}
                        </p>
                    </div>
                    <InviteCollaboratorDialog />
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Members</CardTitle>
                        <CardDescription>
                            {members.length} member
                            {members.length === 1 ? '' : 's'} in this
                            organization
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="px-0">
                        {members.length === 0 && (
                            <p className="h-24 content-center text-center text-muted-foreground">
                                No members yet.
                            </p>
                        )}

                        <div className="hidden xl:block">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="pl-6">
                                            Name
                                        </TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Job title</TableHead>
                                        <TableHead>Added on</TableHead>
                                        <TableHead className="pr-6 text-right">
                                            Role / Actions
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {members.map((member) => (
                                        <TableRow key={member.id}>
                                            <TableCell className="pl-6">
                                                <MemberIdentity
                                                    member={member}
                                                />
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
                                                {formatJoinedAt(
                                                    member.joined_at,
                                                    timezone,
                                                )}
                                            </TableCell>
                                            <TableCell className="pr-6">
                                                <div className="flex items-center justify-end gap-2">
                                                    {!member.can
                                                        .update_role && (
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
                        </div>

                        <div className="flex flex-col gap-3 p-4 xl:hidden">
                            {members.map((member) => (
                                <div
                                    key={member.id}
                                    className="rounded-lg border bg-card p-4"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <MemberIdentity member={member} />
                                        <MemberStatusBadge
                                            status={member.status}
                                        />
                                    </div>

                                    <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                                        <div>
                                            <p className="text-muted-foreground">
                                                Job title
                                            </p>
                                            <p>{member.job_title ?? '—'}</p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">
                                                Added on
                                            </p>
                                            <p>
                                                {formatJoinedAt(
                                                    member.joined_at,
                                                    timezone,
                                                )}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mt-3 flex items-center justify-end gap-2">
                                        {!member.can.update_role && (
                                            <RoleBadge role={member.role} />
                                        )}
                                        <MemberRowActions member={member} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Pending invitations</CardTitle>
                        <CardDescription>
                            {pendingInvitations.length} invitation
                            {pendingInvitations.length === 1 ? '' : 's'} not yet
                            accepted
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="px-0">
                        {pendingInvitations.length === 0 && (
                            <p className="h-24 content-center text-center text-muted-foreground">
                                No pending invitations.
                            </p>
                        )}

                        <div className="hidden xl:block">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="pl-6">
                                            Email
                                        </TableHead>
                                        <TableHead>Role</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Expires on</TableHead>
                                        <TableHead className="pr-6 text-right">
                                            Actions
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {pendingInvitations.map((invitation) => (
                                        <TableRow key={invitation.id}>
                                            <TableCell className="pl-6">
                                                {invitation.email}
                                            </TableCell>
                                            <TableCell>
                                                <RoleBadge
                                                    role={invitation.role}
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <InvitationStatusBadge
                                                    status={invitation.status}
                                                />
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {formatOrgDate(
                                                    invitation.expires_at,
                                                    timezone,
                                                )}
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
                        </div>

                        <div className="flex flex-col gap-3 p-4 xl:hidden">
                            {pendingInvitations.map((invitation) => (
                                <div
                                    key={invitation.id}
                                    className="rounded-lg border bg-card p-4"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <p className="font-medium">
                                            {invitation.email}
                                        </p>
                                        <InvitationStatusBadge
                                            status={invitation.status}
                                        />
                                    </div>

                                    <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                                        <div>
                                            <p className="text-muted-foreground">
                                                Role
                                            </p>
                                            <RoleBadge role={invitation.role} />
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">
                                                Expires on
                                            </p>
                                            <p>
                                                {formatOrgDate(
                                                    invitation.expires_at,
                                                    timezone,
                                                )}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mt-3 flex justify-end">
                                        <InvitationRowActions
                                            invitation={invitation}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {pastInvitations.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Invitation history</CardTitle>
                        </CardHeader>
                        <CardContent className="px-0">
                            <div className="hidden xl:block">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead className="pl-6">
                                                Email
                                            </TableHead>
                                            <TableHead>Role</TableHead>
                                            <TableHead className="pr-6">
                                                Status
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
                                                        status={
                                                            invitation.status
                                                        }
                                                    />
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>

                            <div className="flex flex-col gap-3 p-4 xl:hidden">
                                {pastInvitations.map((invitation) => (
                                    <div
                                        key={invitation.id}
                                        className="rounded-lg border bg-card p-4"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <p className="font-medium">
                                                {invitation.email}
                                            </p>
                                            <InvitationStatusBadge
                                                status={invitation.status}
                                            />
                                        </div>
                                        <div className="mt-3 text-sm">
                                            <p className="text-muted-foreground">
                                                Role
                                            </p>
                                            <RoleBadge role={invitation.role} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>
        </>
    );
}

Collaborators.layout = {
    breadcrumbs: [
        { title: 'Organization', href: edit() },
        { title: 'Team members', href: collaborators() },
    ],
};
