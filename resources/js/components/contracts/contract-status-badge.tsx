import { Badge } from '@/components/ui/badge';
import { useAppLanguage } from '@/lib/app-i18n';
import type { ContractStatusValue } from '@/types';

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
    const { strings } = useAppLanguage();

    return (
        <Badge variant={STATUS_VARIANTS[status]}>
            {strings.contractStatus[status]}
        </Badge>
    );
}
