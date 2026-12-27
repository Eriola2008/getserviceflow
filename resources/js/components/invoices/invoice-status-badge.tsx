import { Badge } from '@/components/ui/badge';
import { useAppLanguage } from '@/lib/app-i18n';
import type { InvoiceStatusValue } from '@/types';

const STATUS_VARIANTS: Record<
    InvoiceStatusValue,
    'success' | 'warning' | 'outline' | 'destructive'
> = {
    draft: 'outline',
    issued: 'warning',
    sent: 'warning',
    payment_pending_verification: 'warning',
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
    const { strings } = useAppLanguage();
    const t = strings.invoiceStatus;

    const statusLabels: Record<InvoiceStatusValue, string> = {
        draft: t.draft,
        issued: t.issued,
        sent: t.sent,
        payment_pending_verification: t.paymentPendingVerification,
        paid: t.paid,
        cancelled: t.cancelled,
    };

    if (isOverdue) {
        return <Badge variant="destructive">{t.overdue}</Badge>;
    }

    return (
        <Badge variant={STATUS_VARIANTS[status]}>{statusLabels[status]}</Badge>
    );
}
