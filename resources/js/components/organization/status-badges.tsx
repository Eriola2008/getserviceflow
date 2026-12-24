import { Badge } from '@/components/ui/badge';
import type {
    OrganizationInvitationStatus,
    OrganizationMemberStatus,
    OrganizationRoleValue,
} from '@/types';

const ROLE_LABELS: Record<OrganizationRoleValue, string> = {
    owner: 'Owner',
    manager: 'Manager',
    employee: 'Employee',
};

export function RoleBadge({ role }: { role: OrganizationRoleValue }) {
    return (
        <Badge variant={role === 'owner' ? 'default' : 'secondary'}>
            {ROLE_LABELS[role]}
        </Badge>
    );
}

const MEMBER_STATUS_LABELS: Record<OrganizationMemberStatus, string> = {
    active: 'Active',
    suspended: 'Suspended',
    removed: 'Removed',
};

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
    return (
        <Badge variant={MEMBER_STATUS_VARIANTS[status]}>
            {MEMBER_STATUS_LABELS[status]}
        </Badge>
    );
}

const INVITATION_STATUS_LABELS: Record<OrganizationInvitationStatus, string> = {
    pending: 'Pending',
    accepted: 'Accepted',
    revoked: 'Revoked',
    expired: 'Expired',
};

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
    return (
        <Badge variant={INVITATION_STATUS_VARIANTS[status]}>
            {INVITATION_STATUS_LABELS[status]}
        </Badge>
    );
}
