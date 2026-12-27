import { Badge } from '@/components/ui/badge';
import { useAppLanguage } from '@/lib/app-i18n';
import type { CustomerStatusValue } from '@/types';

const STATUS_VARIANTS: Record<CustomerStatusValue, 'success' | 'outline'> = {
    active: 'success',
    archived: 'outline',
};

export function CustomerStatusBadge({
    status,
}: {
    status: CustomerStatusValue;
}) {
    const { strings } = useAppLanguage();

    return (
        <Badge variant={STATUS_VARIANTS[status]}>
            {strings.customerStatus[status]}
        </Badge>
    );
}
