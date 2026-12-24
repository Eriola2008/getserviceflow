import { Badge } from '@/components/ui/badge';
import type { InvoiceStatusValue } from '@/types';

const STATUS_LABELS: Record<InvoiceStatusValue, string> = {
    draft: 'Draft',
    issued: 'Issued',
    sent: 'Sent',
    paid: 'Paid',
    cancelled: 'Cancelled',
};

const STATUS_VARIANTS: Record<
    InvoiceStatusValue,
    'success' | 'warning' | 'outline' | 'destructive'
> = {
    draft: 'outline',
    issued: 'warning',
    sent: 'warning',
    paid: 'success',
    cancelled: 'destructive',
};

export function InvoiceStatusBadge({
    status,
    isOverdue = false,
}: {
    status: InvoiceStatusValue;
    isOverdue?: boolean;
}) {
    if (isOverdue) {
        return <Badge variant="destructive">Overdue</Badge>;
    }

    return (
        <Badge variant={STATUS_VARIANTS[status]}>{STATUS_LABELS[status]}</Badge>
    );
}
