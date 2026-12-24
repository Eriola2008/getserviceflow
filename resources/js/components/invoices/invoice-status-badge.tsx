import { Badge } from '@/components/ui/badge';
import type { InvoiceStatusValue } from '@/types';

const STATUS_LABELS: Record<InvoiceStatusValue, string> = {
    draft: 'Brouillon',
    issued: 'Émise',
    sent: 'Envoyée',
    paid: 'Payée',
    cancelled: 'Annulée',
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
        return <Badge variant="destructive">En retard</Badge>;
    }

    return (
        <Badge variant={STATUS_VARIANTS[status]}>{STATUS_LABELS[status]}</Badge>
    );
}
