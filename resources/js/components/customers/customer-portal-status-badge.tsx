import { Badge } from '@/components/ui/badge';
import { useAppLanguage } from '@/lib/app-i18n';
import type { CustomerPortalStatusValue } from '@/types';

const STATUS_VARIANTS: Record<
    CustomerPortalStatusValue,
    'success' | 'outline' | 'secondary'
> = {
    not_invited: 'outline',
    invited: 'secondary',
    active: 'success',
};

export function CustomerPortalStatusBadge({
    status,
}: {
    status: CustomerPortalStatusValue;
}) {
    const { strings } = useAppLanguage();
    const t = strings.customerPortalStatus;
    const labels: Record<CustomerPortalStatusValue, string> = {
        not_invited: t.notInvited,
        invited: t.invited,
        active: t.active,
    };

    return <Badge variant={STATUS_VARIANTS[status]}>{labels[status]}</Badge>;
}
