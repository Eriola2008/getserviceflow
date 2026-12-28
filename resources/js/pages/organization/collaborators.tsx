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
import { useAppLanguage } from '@/lib/app-i18n';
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
    const { strings } = useAppLanguage();
    const t = strings.organizationCollaborators;
    const pendingInvitations = invitations.filter(
        (invitation) => invitation.status === 'pending',
    );
    const pastInvitations = invitations.filter(
        (invitation) => invitation.status !== 'pending',
    );

    return (
        <>
            <Head title={t.headTitle} />

            <div className="space-y-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <Heading
                            title={t.headTitle}
                            description={
                                organization
                                    ? `${t.membersAndInvitationsForPrefix}${organization.name}`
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
                                strings.dashboard.employeesUsed,
                                strings.organizationChoosePlan.unlimited,
                            )}
                        </p>
                    </div>
                    <InviteCollaboratorDialog />
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>{t.membersTitle}</CardTitle>
                        <CardDescription>
                            {members.length}{' '}
                            {members.length === 1
                                ? t.memberCountSingular
                                : t.memberCountPlural}{' '}
                            {t.inThisOrganization}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="px-0">
                        {members.length === 0 && (
                            <p className="h-24 content-center text-center text-muted-foreground">
                                {t.noMembersYet}
                            </p>
                        )}

                        <div className="hidden xl:block">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="pl-6">
                                            {t.colName}
                                        </TableHead>
                                        <TableHead>{t.colStatus}</TableHead>
                                        <TableHead>{t.colJobTitle}</TableHead>
                                        <TableHead>{t.colAddedOn}</TableHead>
                                        <TableHead className="pr-6 text-right">
                                            {t.colRoleActions}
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
                                                {t.colJobTitle}
                                            </p>
                                            <p>{member.job_title ?? '—'}</p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">
                                                {t.colAddedOn}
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
                        <CardTitle>{t.pendingInvitationsTitle}</CardTitle>
                        <CardDescription>
                            {pendingInvitations.length}{' '}
                            {pendingInvitations.length === 1
                                ? t.invitationCountSingular
                                : t.invitationCountPlural}{' '}
                            {t.notYetAccepted}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="px-0">
                        {pendingInvitations.length === 0 && (
                            <p className="h-24 content-center text-center text-muted-foreground">
                                {t.noPendingInvitations}
                            </p>
                        )}

                        <div className="hidden xl:block">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="pl-6">
                                            {t.colEmail}
                                        </TableHead>
                                        <TableHead>{t.colRole}</TableHead>
                                        <TableHead>{t.colStatus}</TableHead>
                                        <TableHead>{t.colExpiresOn}</TableHead>
                                        <TableHead className="pr-6 text-right">
                                            {t.colActions}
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
                                                {t.colRole}
                                            </p>
                                            <RoleBadge role={invitation.role} />
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">
                                                {t.colExpiresOn}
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
                            <CardTitle>{t.invitationHistoryTitle}</CardTitle>
                        </CardHeader>
                        <CardContent className="px-0">
                            <div className="hidden xl:block">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead className="pl-6">
                                                {t.colEmail}
                                            </TableHead>
                                            <TableHead>{t.colRole}</TableHead>
                                            <TableHead className="pr-6">
                                                {t.colStatus}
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
                                                {t.colRole}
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
