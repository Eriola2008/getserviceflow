import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    Calendar,
    FileText,
    MapPin,
    Plus,
    Receipt,
    User,
    Wrench,
} from 'lucide-react';
import { AppointmentStatusBadge } from '@/components/appointments/appointment-status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useOrganizationTimezone } from '@/hooks/use-organization-timezone';
import { formatJobCardDateTime } from '@/lib/datetime';
import { create as createRequest } from '@/routes/client/appointment-requests';
import appointments, { show as showAppointment } from '@/routes/client/appointments';
import contracts from '@/routes/client/contracts';
import invoices from '@/routes/client/invoices';
import type { AppointmentStatusValue } from '@/types';

type Props = {
    customer: { name: string; first_name: string; email: string | null };
    upcomingJobsCount: number;
    activeContractsCount: number;
    unpaidInvoicesCount: number;
    nextAppointment: {
        id: number;
        title: string;
        service_name: string | null;
        scheduled_start_at: string;
        status: AppointmentStatusValue;
        status_label: string;
        address: string | null;
        assigned_member: string | null;
    } | null;
};

const QUICK_LINKS = [
    { label: 'Jobs', href: appointments.index(), icon: Wrench },
    { label: 'Contracts', href: contracts.index(), icon: FileText },
    { label: 'Invoices', href: invoices.index(), icon: Receipt },
];

export default function ClientDashboard({
    customer,
    upcomingJobsCount,
    activeContractsCount,
    unpaidInvoicesCount,
    nextAppointment,
}: Props) {
    const timezone = useOrganizationTimezone();
    const counts: Record<string, number> = {
        Jobs: upcomingJobsCount,
        Contracts: activeContractsCount,
        Invoices: unpaidInvoicesCount,
    };

    return (
        <>
            <Head title="Home" />

            <div className="space-y-6">
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <p className="text-sm text-muted-foreground">Hello,</p>
                        <h1 className="text-2xl font-semibold tracking-tight">{customer.first_name}</h1>
                    </div>
                    <Button asChild size="sm">
                        <Link href={createRequest()}>
                            <Plus />
                            Request a job
                        </Link>
                    </Button>
                </div>

                {nextAppointment ? (
                    <Link href={showAppointment(nextAppointment.id)}>
                        <div className="animate-fade-in-up relative overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br from-primary/85 via-primary/80 to-indigo-700/85 p-6 text-primary-foreground shadow-glow backdrop-blur-xl backdrop-saturate-150">
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute -top-16 -right-16 size-64 rounded-full bg-white/10 blur-2xl"
                            />
                            <div className="relative space-y-3">
                                <div className="flex items-center justify-between">
                                    <p className="text-xs font-medium tracking-wide text-primary-foreground/80 uppercase">
                                        Next job
                                    </p>
                                    <AppointmentStatusBadge status={nextAppointment.status} />
                                </div>
                                <div>
                                    <h2 className="text-xl font-semibold">
                                        {nextAppointment.service_name ?? nextAppointment.title}
                                    </h2>
                                    <p className="text-sm text-primary-foreground/80">
                                        {formatJobCardDateTime(nextAppointment.scheduled_start_at, timezone)}
                                    </p>
                                </div>
                                <div className="flex flex-col gap-1.5 text-sm text-primary-foreground/90">
                                    {nextAppointment.assigned_member && (
                                        <span className="flex items-center gap-2">
                                            <User className="size-4 shrink-0" />
                                            {nextAppointment.assigned_member}
                                        </span>
                                    )}
                                    {nextAppointment.address && (
                                        <span className="flex items-center gap-2">
                                            <MapPin className="size-4 shrink-0" />
                                            {nextAppointment.address}
                                        </span>
                                    )}
                                </div>
                                <div className="flex items-center gap-1 pt-1 text-sm font-medium">
                                    View details
                                    <ArrowRight className="size-4" />
                                </div>
                            </div>
                        </div>
                    </Link>
                ) : (
                    <Card>
                        <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
                            <Calendar className="size-10 text-muted-foreground" />
                            <div>
                                <p className="font-medium">No upcoming jobs</p>
                                <p className="text-sm text-muted-foreground">
                                    Request a job whenever you need us.
                                </p>
                            </div>
                            <Button asChild size="sm">
                                <Link href={createRequest()}>
                                    <Plus />
                                    Request a job
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>
                )}

                <div className="grid grid-cols-3 gap-3">
                    {QUICK_LINKS.map((link) => {
                        const Icon = link.icon;

                        return (
                            <Link key={link.label} href={link.href}>
                                <Card className="transition-colors hover:bg-accent/50">
                                    <CardContent className="flex flex-col items-center gap-2 p-4 text-center">
                                        <Icon className="size-5 text-primary" />
                                        <span className="text-lg font-semibold">
                                            {counts[link.label]}
                                        </span>
                                        <span className="text-xs text-muted-foreground">
                                            {link.label}
                                        </span>
                                    </CardContent>
                                </Card>
                            </Link>
                        );
                    })}
                </div>
            </div>
        </>
    );
}
