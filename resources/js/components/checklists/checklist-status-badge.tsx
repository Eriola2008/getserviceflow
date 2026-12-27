import { Badge } from '@/components/ui/badge';
import { useAppLanguage } from '@/lib/app-i18n';

export function ChecklistStatusBadge({ isActive }: { isActive: boolean }) {
    const { strings } = useAppLanguage();

    return (
        <Badge variant={isActive ? 'success' : 'outline'}>
            {isActive
                ? strings.activeInactiveStatus.active
                : strings.activeInactiveStatus.inactive}
        </Badge>
    );
}
