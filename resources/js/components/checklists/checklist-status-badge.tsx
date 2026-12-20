import { Badge } from '@/components/ui/badge';

export function ChecklistStatusBadge({ isActive }: { isActive: boolean }) {
    return (
        <Badge variant={isActive ? 'success' : 'outline'}>
            {isActive ? 'Active' : 'Inactive'}
        </Badge>
    );
}
