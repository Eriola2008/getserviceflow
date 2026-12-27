import { Link } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';
import { AppointmentTransitionActions } from '@/components/appointments/appointment-transition-actions';
import { Button } from '@/components/ui/button';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { useAppLanguage } from '@/lib/app-i18n';
import { edit } from '@/routes/appointments';
import type { Appointment } from '@/types';

export function AppointmentRowActions({
    appointment,
}: {
    appointment: Appointment;
}) {
    const { strings } = useAppLanguage();
    const t = strings.ownerAppointments;

    return (
        <div className="flex flex-wrap items-center justify-end gap-2">
            <AppointmentTransitionActions appointment={appointment} />

            {/* Correctif réel (retour terrain, 2026-12-26) : auparavant gardé sur `can.update`
                (owner/manager uniquement) — un employé n'avait donc jamais de lien pour entrer
                dans sa propre mission, seulement les boutons de transition ci-dessus. `can.view`
                couvre aussi l'employé assigné. */}
            {appointment.can.view && (
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon" asChild>
                            <Link
                                href={edit(appointment.id)}
                                data-test={`appointment-open-${appointment.id}`}
                            >
                                <ChevronRight />
                                <span className="sr-only">{t.openJob}</span>
                            </Link>
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>{t.openJob}</TooltipContent>
                </Tooltip>
            )}
        </div>
    );
}
