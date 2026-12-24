import { Badge } from '@/components/ui/badge';
import type { AppointmentStatusValue } from '@/types';

export const APPOINTMENT_STATUS_LABELS: Record<AppointmentStatusValue, string> = {
    scheduled: 'Planifiée',
    confirmed: 'Confirmée',
    in_progress: 'En cours',
    completed: 'Terminée',
    cancelled: 'Annulée',
    no_show: 'Absence client',
};

const STATUS_VARIANTS: Record<
    AppointmentStatusValue,
    'success' | 'warning' | 'outline' | 'destructive' | 'info' | 'secondary'
> = {
    scheduled: 'secondary',
    confirmed: 'info',
    in_progress: 'warning',
    completed: 'success',
    cancelled: 'destructive',
    no_show: 'outline',
};

export function AppointmentStatusBadge({ status }: { status: AppointmentStatusValue }) {
    return <Badge variant={STATUS_VARIANTS[status]}>{APPOINTMENT_STATUS_LABELS[status]}</Badge>;
}
