import { usePage } from '@inertiajs/react';
import { Badge } from '@/components/ui/badge';
import type { AppointmentStatusValue } from '@/types';

export const APPOINTMENT_STATUS_LABELS: Record<AppointmentStatusValue, string> = {
    scheduled: 'Scheduled',
    confirmed: 'Confirmed',
    in_progress: 'In progress',
    completed: 'Completed',
    cancelled: 'Cancelled',
    no_show: 'No-show',
};

// Vocabulaire simple en français pour l'espace employée (retour terrain d'Abiola, Partie 1) —
// le reste de l'application (patron/manager) garde l'anglais déjà livré.
const EMPLOYEE_APPOINTMENT_STATUS_LABELS: Record<AppointmentStatusValue, string> = {
    scheduled: 'Prévue',
    confirmed: 'Confirmée',
    in_progress: 'En cours',
    completed: 'Terminée',
    cancelled: 'Annulée',
    no_show: 'Absence',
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
    const { organization } = usePage().props;
    const labels =
        organization?.role === 'employee'
            ? EMPLOYEE_APPOINTMENT_STATUS_LABELS
            : APPOINTMENT_STATUS_LABELS;

    return <Badge variant={STATUS_VARIANTS[status]}>{labels[status]}</Badge>;
}
