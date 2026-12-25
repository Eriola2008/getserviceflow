import { Link } from '@inertiajs/react';
import { Pencil } from 'lucide-react';
import { AppointmentTransitionActions } from '@/components/appointments/appointment-transition-actions';
import { Button } from '@/components/ui/button';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { edit } from '@/routes/appointments';
import type { Appointment } from '@/types';

export function AppointmentRowActions({
    appointment,
}: {
    appointment: Appointment;
}) {
    return (
        <div className="flex flex-wrap items-center justify-end gap-2">
            <AppointmentTransitionActions appointment={appointment} />

            {appointment.can.update && (
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon" asChild>
                            <Link href={edit(appointment.id)}>
                                <Pencil />
                                <span className="sr-only">Edit</span>
                            </Link>
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>Edit this job</TooltipContent>
                </Tooltip>
            )}
        </div>
    );
}
