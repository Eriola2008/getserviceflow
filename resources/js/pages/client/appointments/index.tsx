import { Head, Link } from '@inertiajs/react';
import { Calendar, ChevronRight, Plus, User, Wrench } from 'lucide-react';
import { useState } from 'react';
import { AppointmentStatusBadge } from '@/components/appointments/appointment-status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useOrganizationTimezone } from '@/hooks/use-organization-timezone';
import { formatJobCardDateTime } from '@/lib/datetime';
import { create as createRequest } from '@/routes/client/appointment-requests';
import { show } from '@/routes/client/appointments';
import type { AppointmentStatusValue } from '@/types';

type ClientAppointment = {
    id: number;
    title: string;
    service_name: string | null;
    scheduled_start_at: string;
    scheduled_end_at: string;
    status: AppointmentStatusValue;
    status_label: string;
    assigned_member: string | null;
};

type Props = {
    appointments: ClientAppointment[];
};

const PAST_STATUSES: AppointmentStatusValue[] = ['completed', 'cancelled', 'no_show'];

export default function ClientAppointmentsIndex({ appointments }: Props) {
    const timezone = useOrganizationTimezone();
    const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');

    const upcoming = appointments.filter((a) => !PAST_STATUSES.includes(a.status));
    const past = appointments.filter((a) => PAST_STATUSES.includes(a.status));
    const visible = tab === 'upcoming' ? upcoming : past;

    return (
        <>
            <Head title="My Services" />

            <div className="space-y-6">
                <div className="flex items-center justify-between gap-4">
                    <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">My Services</h1>
                    <Button asChild className="bg-amber-500 text-white hover:bg-amber-600">
                        <Link href={createRequest()}>
                            <Plus />
                            Request
                        </Link>
                    </Button>
                </div>

                <div className="inline-flex gap-1 rounded-xl bg-secondary p-1">
                    <button
                        type="button"
                        onClick={() => setTab('upcoming')}
                        className={
                            tab === 'upcoming'
                                ? 'rounded-lg bg-card px-3.5 py-1.5 text-sm font-medium shadow-xs'
                                : 'rounded-lg px-3.5 py-1.5 text-sm text-muted-foreground hover:text-foreground'
                        }
                    >
                        Upcoming ({upcoming.length})
                    </button>
                    <button
                        type="button"
                        onClick={() => setTab('past')}
                        className={
                            tab === 'past'
                                ? 'rounded-lg bg-card px-3.5 py-1.5 text-sm font-medium shadow-xs'
                                : 'rounded-lg px-3.5 py-1.5 text-sm text-muted-foreground hover:text-foreground'
                        }
                    >
                        Past ({past.length})
                    </button>
                </div>

                {visible.length === 0 ? (
                    <Card className="rounded-2xl border-dashed border-border shadow-none">
                        <CardContent className="flex flex-col items-center gap-2 py-12 text-center">
                            <div className="flex size-14 items-center justify-center rounded-full bg-secondary">
                                <Calendar className="size-7 text-primary" />
                            </div>
                            <p className="font-bold text-foreground">
                                {tab === 'upcoming' ? 'No upcoming services' : 'No past services yet'}
                            </p>
                            {tab === 'upcoming' && (
                                <p className="text-sm text-muted-foreground">
                                    Request a service whenever you need us.
                                </p>
                            )}
                        </CardContent>
                    </Card>
                ) : (
                    <div className="flex flex-col gap-3">
                        {visible.map((appointment) => (
                            <Link key={appointment.id} href={show(appointment.id)}>
                                <Card className="rounded-2xl border-border shadow-sm transition-colors hover:bg-secondary/40">
                                    <CardContent className="flex items-center gap-3 p-4">
                                        <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                                            <Wrench className="size-5" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate font-semibold text-foreground">
                                                {appointment.service_name ?? appointment.title}
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                {formatJobCardDateTime(appointment.scheduled_start_at, timezone)}
                                            </p>
                                            {appointment.assigned_member && (
                                                <p className="flex items-center gap-1 text-xs text-muted-foreground">
                                                    <User className="size-3" />
                                                    {appointment.assigned_member}
                                                </p>
                                            )}
                                        </div>
                                        <div className="flex shrink-0 flex-col items-end gap-2">
                                            <AppointmentStatusBadge status={appointment.status} />
                                            <ChevronRight className="size-4 text-muted-foreground" />
                                        </div>
                                    </CardContent>
                                </Card>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}
