import { Head } from '@inertiajs/react';
import { AppointmentStatusBadge } from '@/components/appointments/appointment-status-badge';
import Heading from '@/components/heading';
import { Card, CardContent } from '@/components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useOrganizationTimezone } from '@/hooks/use-organization-timezone';
import { formatOrgDateTime } from '@/lib/datetime';
import type { AppointmentStatusValue } from '@/types';

type ClientAppointment = {
    id: number;
    title: string;
    service_name: string | null;
    scheduled_start_at: string;
    scheduled_end_at: string;
    status: AppointmentStatusValue;
    status_label: string;
};

type Props = {
    appointments: ClientAppointment[];
};

export default function ClientAppointmentsIndex({ appointments }: Props) {
    const timezone = useOrganizationTimezone();

    return (
        <>
            <Head title="Missions" />

            <div className="space-y-6">
                <Heading
                    title="Missions"
                    description="Vos missions avec nous"
                />

                <Card>
                    <CardContent className="overflow-x-auto p-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Titre</TableHead>
                                    <TableHead>Service</TableHead>
                                    <TableHead>Statut</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {appointments.length === 0 && (
                                    <TableRow>
                                        <TableCell
                                            colSpan={4}
                                            className="py-8 text-center text-muted-foreground"
                                        >
                                            Aucune mission pour le moment.
                                        </TableCell>
                                    </TableRow>
                                )}
                                {appointments.map((appointment) => (
                                    <TableRow key={appointment.id}>
                                        <TableCell>
                                            {formatOrgDateTime(appointment.scheduled_start_at, timezone)}
                                        </TableCell>
                                        <TableCell>{appointment.title}</TableCell>
                                        <TableCell>{appointment.service_name ?? '—'}</TableCell>
                                        <TableCell>
                                            <AppointmentStatusBadge status={appointment.status} />
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}
