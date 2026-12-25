import { Badge } from '@/components/ui/badge';
import type { CustomerStatusValue } from '@/types';

const STATUS_LABELS: Record<CustomerStatusValue, string> = {
    active: 'Active',
    archived: 'Archived',
};

const STATUS_VARIANTS: Record<CustomerStatusValue, 'success' | 'outline'> = {
    active: 'success',
    archived: 'outline',
};

export function CustomerStatusBadge({
    status,
}: {
    status: CustomerStatusValue;
}) {
    return (
        <Badge variant={STATUS_VARIANTS[status]}>{STATUS_LABELS[status]}</Badge>
    );
}
