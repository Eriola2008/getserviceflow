import { Badge } from '@/components/ui/badge';
import { useAppLanguage } from '@/lib/app-i18n';
import type { AppStrings } from '@/data/app-translations';
import type { AppointmentStatusValue } from '@/types';

export function getAppointmentStatusLabels(
    t: AppStrings['appointmentStatus'],
): Record<AppointmentStatusValue, string> {
    return {
        scheduled: t.scheduled,
        confirmed: t.confirmed,
        in_progress: t.inProgress,
        awaiting_validation: t.awaitingValidation,
        completed: t.completed,
        cancelled: t.cancelled,
        no_show: t.noShow,
    };
}

const STATUS_VARIANTS: Record<
    AppointmentStatusValue,
    'success' | 'warning' | 'outline' | 'destructive' | 'info' | 'secondary'
> = {
    scheduled: 'secondary',
    confirmed: 'info',
    in_progress: 'warning',
    awaiting_validation: 'warning',
    completed: 'success',
    cancelled: 'destructive',
    no_show: 'outline',
};

export function AppointmentStatusBadge({
    status,
}: {
    status: AppointmentStatusValue;
}) {
    const { strings } = useAppLanguage();
    const labels = getAppointmentStatusLabels(strings.appointmentStatus);

    return <Badge variant={STATUS_VARIANTS[status]}>{labels[status]}</Badge>;
}
