import { Badge } from '@/components/ui/badge';
import { useAppLanguage } from '@/lib/app-i18n';
import type {
    OrganizationInvitationStatus,
    OrganizationMemberStatus,
    OrganizationRoleValue,
} from '@/types';

export function RoleBadge({ role }: { role: OrganizationRoleValue }) {
    const { strings } = useAppLanguage();
    const ROLE_LABELS: Record<OrganizationRoleValue, string> = {
        owner: strings.organizationRoles.owner,
        manager: strings.organizationRoles.manager,
        employee: strings.organizationRoles.employee,
    };

    return (
        <Badge variant={role === 'owner' ? 'default' : 'secondary'}>
            {ROLE_LABELS[role]}
        </Badge>
    );
}

const MEMBER_STATUS_VARIANTS: Record<
    OrganizationMemberStatus,
    'success' | 'warning' | 'outline'
> = {
    active: 'success',
    suspended: 'warning',
    removed: 'outline',
};

export function MemberStatusBadge({
    status,
}: {
    status: OrganizationMemberStatus;
}) {
    const { strings } = useAppLanguage();
    const MEMBER_STATUS_LABELS: Record<OrganizationMemberStatus, string> = {
        active: strings.organizationStatusBadges.memberActive,
        suspended: strings.organizationStatusBadges.memberSuspended,
        removed: strings.organizationStatusBadges.memberRemoved,
    };

    return (
        <Badge variant={MEMBER_STATUS_VARIANTS[status]}>
            {MEMBER_STATUS_LABELS[status]}
        </Badge>
    );
}

const INVITATION_STATUS_VARIANTS: Record<
    OrganizationInvitationStatus,
    'success' | 'warning' | 'outline'
> = {
    pending: 'warning',
    accepted: 'success',
    revoked: 'outline',
    expired: 'outline',
};

export function InvitationStatusBadge({
    status,
}: {
    status: OrganizationInvitationStatus;
}) {
    const { strings } = useAppLanguage();
    const INVITATION_STATUS_LABELS: Record<
        OrganizationInvitationStatus,
        string
    > = {
        pending: strings.organizationStatusBadges.invitationPending,
        accepted: strings.organizationStatusBadges.invitationAccepted,
        revoked: strings.organizationStatusBadges.invitationRevoked,
        expired: strings.organizationStatusBadges.invitationExpired,
    };

    return (
        <Badge variant={INVITATION_STATUS_VARIANTS[status]}>
            {INVITATION_STATUS_LABELS[status]}
        </Badge>
    );
}
