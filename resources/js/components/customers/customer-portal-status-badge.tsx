import { Badge } from '@/components/ui/badge';
import type { CustomerPortalStatusValue } from '@/types';

const STATUS_LABELS: Record<CustomerPortalStatusValue, string> = {
    not_invited: 'Pas invité',
    invited: 'Invitation envoyée',
    active: 'Compte actif',
};

const STATUS_VARIANTS: Record<CustomerPortalStatusValue, 'success' | 'outline' | 'secondary'> = {
    not_invited: 'outline',
    invited: 'secondary',
    active: 'success',
};

export function CustomerPortalStatusBadge({ status }: { status: CustomerPortalStatusValue }) {
    return <Badge variant={STATUS_VARIANTS[status]}>{STATUS_LABELS[status]}</Badge>;
}
