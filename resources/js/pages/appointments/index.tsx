import { Head, Link, router, usePage, usePoll } from '@inertiajs/react';
import { CalendarDays, ChevronRight, Plus } from 'lucide-react';
import { AppointmentRowActions } from '@/components/appointments/appointment-row-actions';
import { AppointmentStatusBadge } from '@/components/appointments/appointment-status-badge';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Pagination } from '@/components/ui/pagination';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { translateJourneyStep } from '@/data/app-translations';
import { useOrganizationTimezone } from '@/hooks/use-organization-timezone';
import { useAppLanguage } from '@/lib/app-i18n';
import { formatOrgDate, formatOrgTime } from '@/lib/datetime';
import { calendar, create, edit, index } from '@/routes/appointments';
import { index as appointmentRequestsIndex } from '@/routes/appointment-requests';
import type {
    Appointment,
    AppointmentCustomerOption,
    AppointmentMemberOption,
    AppointmentServiceOption,
    Paginated,
} from '@/types';

type Props = {
    appointments: Paginated<Appointment>;
    customers: AppointmentCustomerOption[];
    services: AppointmentServiceOption[];
    members: AppointmentMemberOption[];
    filters: {
        status: string;
        customer_id: string | number | null;
        service_id: string | number | null;
        organization_member_id: string | number | null;
        date_from: string;
        date_to: string;
    };
    can: {
        create: boolean;
    };
    pendingRequestsCount: number;
    awaitingValidationCount: number;
};

function formatDuration(start: string, end: string): string {
    const minutes = Math.round(
        (new Date(end).getTime() - new Date(start).getTime()) / 60000,
    );

    return `${minutes} min`;
}

export default function AppointmentsIndex({
    appointments,
    customers,
    services,
    members,
    filters,
    can,
    pendingRequestsCount,
    awaitingValidationCount,
}: Props) {
    const timezone = useOrganizationTimezone();
    const { organization } = usePage().props;
    const isEmployee = organization?.role === 'employee';
    const { strings } = useAppLanguage();
    const t = strings.ownerAppointments;
    const s = strings.appointmentStatus;
    const STATUS_TABS: { value: string; label: string }[] = [
        { value: 'all', label: t.tabAll },
        { value: 'scheduled', label: s.scheduled },
        { value: 'confirmed', label: s.confirmed },
        { value: 'in_progress', label: s.inProgress },
        { value: 'awaiting_validation', label: s.awaitingValidation },
        { value: 'completed', label: s.completed },
        { value: 'cancelled', label: s.cancelled },
        { value: 'no_show', label: t.tabNoShows },
    ];
    // Simplified tab set for the employee view (field feedback, past mission) — only their own
    // jobs, fewer statuses than the owner/manager view.
    const EMPLOYEE_STATUS_TABS: { value: string; label: string }[] = [
        { value: 'all', label: t.tabAll },
        { value: 'scheduled', label: s.scheduled },
        { value: 'in_progress', label: s.inProgress },
        { value: 'awaiting_validation', label: s.awaitingValidation },
        { value: 'completed', label: s.completed },
        { value: 'cancelled', label: s.cancelled },
    ];
    const statusTabs = isEmployee ? EMPLOYEE_STATUS_TABS : STATUS_TABS;

    // Correctif de précision (2026-12-25) : une mission nouvellement assignée apparaît ici sans
    // rechargement manuel — remplace la liste à chaque poll, jamais un doublon.
    usePoll(15000, {
        only: [
            'appointments',
            'pendingRequestsCount',
            'awaitingValidationCount',
        ],
    });

    function updateFilters(next: Partial<Props['filters']>) {
        router.get(
            index(),
            { ...filters, ...next },
            { preserveState: true, replace: true },
        );
    }

    return (
        <>
            <Head title={isEmployee ? t.myJobsTitle : t.jobsTitle} />

            <div className="space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    {isEmployee ? (
                        <Heading title={t.myJobsTitle} />
                    ) : (
                        <Heading
                            title={t.jobsTitle}
                            description={t.jobsDescription}
                        />
                    )}
                    <div className="flex items-center gap-2">
                        <Button variant="outline" asChild>
                            <Link href={calendar()}>
                                <CalendarDays />
                                {t.calendar}
                            </Link>
                        </Button>
                        {can.create && (
                            <Button asChild>
                                <Link href={create()}>
                                    <Plus />
                                    {t.addAJob}
                                </Link>
                            </Button>
                        )}
                    </div>
                </div>

                {pendingRequestsCount > 0 && (
                    <Link
                        href={appointmentRequestsIndex()}
                        className="flex items-center justify-between rounded-lg border border-warning/40 bg-warning/10 px-4 py-3 text-sm font-medium hover:bg-warning/15"
                    >
                        <span>
                            {pendingRequestsCount} {t.pendingRequestsNotice}
                        </span>
                        <span className="text-warning">{t.review}</span>
                    </Link>
                )}

                {awaitingValidationCount > 0 && (
                    <Link
                        href={index({
                            query: { status: 'awaiting_validation' },
                        })}
                        className="flex items-center justify-between rounded-lg border border-warning/40 bg-warning/10 px-4 py-3 text-sm font-medium hover:bg-warning/15"
                        data-test="awaiting-validation-banner"
                    >
                        <span>
                            {awaitingValidationCount}{' '}
                            {t.awaitingValidationNotice}
                        </span>
                        <span className="text-warning">{t.review}</span>
                    </Link>
                )}

                <div className="flex flex-wrap items-center gap-4">
                    <div className="inline-flex flex-wrap gap-1 rounded-lg bg-muted p-1">
                        {statusTabs.map((tab) => (
                            <button
                                key={tab.value}
                                type="button"
                                onClick={() =>
                                    updateFilters({ status: tab.value })
                                }
                                className={
                                    filters.status === tab.value
                                        ? 'rounded-md bg-card px-3.5 py-1.5 text-sm shadow-xs'
                                        : 'rounded-md px-3.5 py-1.5 text-sm text-muted-foreground hover:bg-accent'
                                }
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    <Select
                        value={
                            filters.customer_id
                                ? String(filters.customer_id)
                                : 'all'
                        }
                        onValueChange={(value) =>
                            updateFilters({
                                customer_id: value === 'all' ? null : value,
                            })
                        }
                    >
                        <SelectTrigger className="w-48">
                            <SelectValue placeholder={t.customer} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">
                                {t.allCustomers}
                            </SelectItem>
                            {customers.map((customer) => (
                                <SelectItem
                                    key={customer.id}
                                    value={String(customer.id)}
                                >
                                    {customer.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Select
                        value={
                            filters.service_id
                                ? String(filters.service_id)
                                : 'all'
                        }
                        onValueChange={(value) =>
                            updateFilters({
                                service_id: value === 'all' ? null : value,
                            })
                        }
                    >
                        <SelectTrigger className="w-48">
                            <SelectValue placeholder={t.service} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">{t.allServices}</SelectItem>
                            {services.map((service) => (
                                <SelectItem
                                    key={service.id}
                                    value={String(service.id)}
                                >
                                    {service.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Select
                        value={
                            filters.organization_member_id
                                ? String(filters.organization_member_id)
                                : 'all'
                        }
                        onValueChange={(value) =>
                            updateFilters({
                                organization_member_id:
                                    value === 'all' ? null : value,
                            })
                        }
                    >
                        <SelectTrigger className="w-48">
                            <SelectValue placeholder={t.teamMember} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">
                                {t.allTeamMembers}
                            </SelectItem>
                            {members.map((member) => (
                                <SelectItem
                                    key={member.id}
                                    value={String(member.id)}
                                >
                                    {member.user.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Input
                        type="date"
                        className="w-40"
                        value={filters.date_from}
                        onChange={(event) =>
                            updateFilters({ date_from: event.target.value })
                        }
                    />
                    <Input
                        type="date"
                        className="w-40"
                        value={filters.date_to}
                        onChange={(event) =>
                            updateFilters({ date_to: event.target.value })
                        }
                    />
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>
                            {appointments.total} {t.jobsCount}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="px-0">
                        {appointments.data.length === 0 && (
                            <p className="px-6 py-10 text-center text-sm text-muted-foreground">
                                {isEmployee ? t.noJobsForYou : t.noJobsYet}
                            </p>
                        )}

                        {/* Desktop/tablette : tableau complet. En dessous de `md`, un tableau à 8
                            colonnes devient illisible — remplacé par des cartes empilées. */}
                        {appointments.data.length > 0 && (
                            <div className="hidden xl:block">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead className="pl-6">
                                                {t.colDate}
                                            </TableHead>
                                            <TableHead>{t.colTime}</TableHead>
                                            <TableHead>
                                                {t.colCustomer}
                                            </TableHead>
                                            <TableHead>
                                                {t.colService}
                                            </TableHead>
                                            <TableHead>
                                                {t.colTeamMember}
                                            </TableHead>
                                            <TableHead>
                                                {t.colDuration}
                                            </TableHead>
                                            <TableHead>{t.colStatus}</TableHead>
                                            <TableHead className="pr-6 text-right">
                                                {t.colActions}
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {appointments.data.map(
                                            (appointment) => (
                                                <TableRow key={appointment.id}>
                                                    <TableCell className="pl-6 font-medium">
                                                        {formatOrgDate(
                                                            appointment.scheduled_start_at,
                                                            timezone,
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="text-muted-foreground">
                                                        {formatOrgTime(
                                                            appointment.scheduled_start_at,
                                                            timezone,
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="text-muted-foreground">
                                                        {appointment.customer
                                                            ?.name ?? '—'}
                                                    </TableCell>
                                                    <TableCell className="text-muted-foreground">
                                                        {appointment.service
                                                            ?.name ?? '—'}
                                                    </TableCell>
                                                    <TableCell className="text-muted-foreground">
                                                        {(
                                                            appointment.assigned_members ??
                                                            []
                                                        )
                                                            .map(
                                                                (member) =>
                                                                    member.user
                                                                        .name,
                                                            )
                                                            .join(', ') || '—'}
                                                    </TableCell>
                                                    <TableCell className="text-muted-foreground">
                                                        {formatDuration(
                                                            appointment.scheduled_start_at,
                                                            appointment.scheduled_end_at,
                                                        )}
                                                    </TableCell>
                                                    <TableCell>
                                                        <AppointmentStatusBadge
                                                            status={
                                                                appointment.status
                                                            }
                                                        />
                                                        {appointment.journey_step && (
                                                            <p className="mt-1 text-xs text-muted-foreground">
                                                                {translateJourneyStep(
                                                                    strings,
                                                                    appointment.journey_step,
                                                                )}
                                                            </p>
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="pr-6">
                                                        <AppointmentRowActions
                                                            appointment={
                                                                appointment
                                                            }
                                                        />
                                                    </TableCell>
                                                </TableRow>
                                            ),
                                        )}
                                    </TableBody>
                                </Table>
                            </div>
                        )}

                        {/* Mobile : une carte par intervention, informations essentielles en
                            premier (date/heure, client), actions accessibles sans défilement
                            horizontal. */}
                        {appointments.data.length > 0 && (
                            <ul className="divide-y xl:hidden">
                                {appointments.data.map((appointment) => {
                                    const cardBody = (
                                        <>
                                            <div className="flex items-start justify-between gap-2">
                                                <div>
                                                    <div className="font-medium">
                                                        {formatOrgDate(
                                                            appointment.scheduled_start_at,
                                                            timezone,
                                                        )}{' '}
                                                        ·{' '}
                                                        {formatOrgTime(
                                                            appointment.scheduled_start_at,
                                                            timezone,
                                                        )}
                                                    </div>
                                                    <div className="text-sm text-muted-foreground">
                                                        {appointment.customer
                                                            ?.name ?? '—'}
                                                    </div>
                                                    {appointment.journey_step && (
                                                        <div className="text-xs text-muted-foreground">
                                                            {translateJourneyStep(
                                                                strings,
                                                                appointment.journey_step,
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <AppointmentStatusBadge
                                                        status={
                                                            appointment.status
                                                        }
                                                    />
                                                    {appointment.can.view && (
                                                        <ChevronRight className="size-4 text-muted-foreground" />
                                                    )}
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
                                                <div>
                                                    {appointment.service
                                                        ?.name ?? '—'}
                                                </div>
                                                <div>
                                                    {formatDuration(
                                                        appointment.scheduled_start_at,
                                                        appointment.scheduled_end_at,
                                                    )}
                                                </div>
                                                <div className="col-span-2">
                                                    {(
                                                        appointment.assigned_members ??
                                                        []
                                                    )
                                                        .map(
                                                            (member) =>
                                                                member.user
                                                                    .name,
                                                        )
                                                        .join(', ') ||
                                                        t.noTeamMemberAssigned}
                                                </div>
                                            </div>
                                        </>
                                    );

                                    return (
                                        <li
                                            key={appointment.id}
                                            className="space-y-3 px-4 py-4"
                                        >
                                            {/* Correctif réel (retour terrain, 2026-12-26) : toute la
                                            carte (hors boutons d'action ci-dessous) ouvre
                                            désormais la mission — avant ce correctif, un employé
                                            n'avait aucun moyen de "rentrer dans le job" sur
                                            mobile, seulement les boutons Start/Confirm inline. */}
                                            {appointment.can.view ? (
                                                <Link
                                                    href={edit(appointment.id)}
                                                    className="block space-y-3"
                                                    data-test={`appointment-card-${appointment.id}`}
                                                >
                                                    {cardBody}
                                                </Link>
                                            ) : (
                                                <div className="space-y-3">
                                                    {cardBody}
                                                </div>
                                            )}
                                            <AppointmentRowActions
                                                appointment={appointment}
                                            />
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </CardContent>
                </Card>

                <Pagination links={appointments.links} />
            </div>
        </>
    );
}

AppointmentsIndex.layout = {
    breadcrumbs: [{ title: 'Jobs', href: index() }],
};
