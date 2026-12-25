import { Badge } from '@/components/ui/badge';
import type { ContractStatusValue } from '@/types';

const STATUS_LABELS: Record<ContractStatusValue, string> = {
    active: 'Active',
    paused: 'Paused',
    ended: 'Ended',
    cancelled: 'Cancelled',
};

const STATUS_VARIANTS: Record<
    ContractStatusValue,
    'success' | 'warning' | 'outline' | 'destructive'
> = {
    active: 'success',
    paused: 'warning',
    ended: 'outline',
    cancelled: 'destructive',
};

export function ContractStatusBadge({
    status,
}: {
    status: ContractStatusValue;
}) {
    return (
        <Badge variant={STATUS_VARIANTS[status]}>{STATUS_LABELS[status]}</Badge>
    );
}
