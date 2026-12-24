import { Head, Link, router } from '@inertiajs/react';
import { ChevronLeft, ChevronRight, List, Plus } from 'lucide-react';
import { AppointmentStatusBadge } from '@/components/appointments/appointment-status-badge';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useOrganizationTimezone } from '@/hooks/use-organization-timezone';
import { formatOrgTime, orgDateKey } from '@/lib/datetime';
import { cn } from '@/lib/utils';
import { calendar, create, edit, index } from '@/routes/appointments';
import type {
    Appointment,
    AppointmentCalendarRange,
    AppointmentCalendarView,
    AppointmentMemberOption,
} from '@/types';

type Props = {
    appointments: Appointment[];
    range: AppointmentCalendarRange;
    members: AppointmentMemberOption[];
    filters: {
        status: string;
        organization_member_id: string | number | null;
    };
    can: {
        create: boolean;
    };
};

const VIEW_LABELS: Record<AppointmentCalendarView, string> = {
    day: 'Jour',
    week: 'Semaine',
    month: 'Mois',
};

const WEEKDAY_LABELS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

function enumerateDays(start: string, end: string): string[] {
    const days: string[] = [];
    const cursor = new Date(`${start}T00:00:00`);
    const last = new Date(`${end}T00:00:00`);

    while (cursor <= last) {
        days.push(cursor.toISOString().slice(0, 10));
        cursor.setDate(cursor.getDate() + 1);
    }

    return days;
}

function navigate(
    range: AppointmentCalendarRange,
    direction: -1 | 0 | 1,
    filters: Props['filters'],
    timezone: string,
) {
    const anchor = new Date(`${range.date}T00:00:00`);

    if (direction === 0) {
        // "Today" means the organization's local calendar day — never a raw UTC slice, which
        // could be off by a day right around the organization's local midnight.
        router.get(
            calendar(),
            {
                view: range.view,
                date: orgDateKey(new Date().toISOString(), timezone),
                ...filters,
            },
            { preserveState: true, replace: true },
        );

        return;
    }

    if (range.view === 'day') {
        anchor.setDate(anchor.getDate() + direction);
    } else if (range.view === 'week') {
        anchor.setDate(anchor.getDate() + direction * 7);
    } else {
        anchor.setMonth(anchor.getMonth() + direction);
    }

    router.get(
        calendar(),
        {
            view: range.view,
            date: anchor.toISOString().slice(0, 10),
            ...filters,
        },
        { preserveState: true, replace: true },
    );
}

function changeView(
    range: AppointmentCalendarRange,
    view: AppointmentCalendarView,
    filters: Props['filters'],
) {
    router.get(
        calendar(),
        { view, date: range.date, ...filters },
        { preserveState: true, replace: true },
    );
}

export default function AppointmentsCalendar({
    appointments,
    range,
    members,
    filters,
    can,
}: Props) {
    const timezone = useOrganizationTimezone();
    const days = enumerateDays(range.start, range.end);
    const anchorMonth = new Date(`${range.date}T00:00:00`).getMonth();

    const byDay = new Map<string, Appointment[]>();
    for (const appointment of appointments) {
        const key = orgDateKey(appointment.scheduled_start_at, timezone);
        byDay.set(key, [...(byDay.get(key) ?? []), appointment]);
    }

    function updateFilters(next: Partial<Props['filters']>) {
        const merged = { ...filters, ...next };

        router.get(
            calendar(),
            { view: range.view, date: range.date, ...merged },
            { preserveState: true, replace: true },
        );
    }

    return (
        <>
            <Head title="Calendrier des missions" />

            <div className="space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <Heading
                        title="Calendrier"
                        description="Vue planning des missions de votre organisation"
                    />
                    <div className="flex items-center gap-2">
                        <Button variant="outline" asChild>
                            <Link href={index()}>
                                <List />
                                Liste
                            </Link>
                        </Button>
                        {can.create && (
                            <Button asChild>
                                <Link href={create()}>
                                    <Plus />
                                    Ajouter une mission
                                </Link>
                            </Button>
                        )}
                    </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="icon"
                            onClick={() =>
                                navigate(range, -1, filters, timezone)
                            }
                        >
                            <ChevronLeft />
                        </Button>
                        <Button
                            variant="outline"
                            onClick={() =>
                                navigate(range, 0, filters, timezone)
                            }
                        >
                            Aujourd'hui
                        </Button>
                        <Button
                            variant="outline"
                            size="icon"
                            onClick={() =>
                                navigate(range, 1, filters, timezone)
                            }
                        >
                            <ChevronRight />
                        </Button>
                        <span className="ml-2 text-sm font-medium">
                            {new Date(
                                `${range.date}T00:00:00`,
                            ).toLocaleDateString('fr-FR', {
                                month: 'long',
                                year: 'numeric',
                            })}
                        </span>
                    </div>

                    <div className="flex items-center gap-2">
                        <div className="inline-flex gap-1 rounded-lg bg-muted p-1">
                            {(
                                Object.keys(
                                    VIEW_LABELS,
                                ) as AppointmentCalendarView[]
                            ).map((view) => (
                                <button
                                    key={view}
                                    type="button"
                                    onClick={() =>
                                        changeView(range, view, filters)
                                    }
                                    className={
                                        range.view === view
                                            ? 'rounded-md bg-card px-3.5 py-1.5 text-sm shadow-xs'
                                            : 'rounded-md px-3.5 py-1.5 text-sm text-muted-foreground hover:bg-accent'
                                    }
                                >
                                    {VIEW_LABELS[view]}
                                </button>
                            ))}
                        </div>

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
                                <SelectValue placeholder="Membre de l'équipe" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">
                                    Toute l'équipe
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

                        <Select
                            value={filters.status || 'all'}
                            onValueChange={(value) =>
                                updateFilters({
                                    status: value === 'all' ? '' : value,
                                })
                            }
                        >
                            <SelectTrigger className="w-40">
                                <SelectValue placeholder="Statut" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">
                                    Tous les statuts
                                </SelectItem>
                                <SelectItem value="scheduled">
                                    Planifiées
                                </SelectItem>
                                <SelectItem value="confirmed">
                                    Confirmées
                                </SelectItem>
                                <SelectItem value="in_progress">
                                    En cours
                                </SelectItem>
                                <SelectItem value="completed">
                                    Terminées
                                </SelectItem>
                                <SelectItem value="cancelled">
                                    Annulées
                                </SelectItem>
                                <SelectItem value="no_show">
                                    Absences client
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                {range.view === 'month' && (
                    <>
                        {/* Desktop/tablet: standard calendar grid. A reduced 7-column grid would fit
                            on a phone but would be unusable (cells only a few dozen pixels wide) —
                            replaced below by an agenda view. */}
                        <Card className="hidden md:block">
                            <CardContent className="p-0">
                                <div className="grid grid-cols-7 border-b text-center text-xs font-medium text-muted-foreground">
                                    {WEEKDAY_LABELS.map((label) => (
                                        <div key={label} className="py-2">
                                            {label}
                                        </div>
                                    ))}
                                </div>
                                <div className="grid grid-cols-7">
                                    {days.map((day) => {
                                        const dayAppointments =
                                            byDay.get(day) ?? [];
                                        const isOutsideMonth =
                                            new Date(
                                                `${day}T00:00:00`,
                                            ).getMonth() !== anchorMonth;
                                        const isToday =
                                            day ===
                                            new Date()
                                                .toISOString()
                                                .slice(0, 10);

                                        return (
                                            <div
                                                key={day}
                                                className={cn(
                                                    'min-h-28 border-r border-b p-1.5 last:border-r-0',
                                                    isOutsideMonth &&
                                                        'bg-muted/40',
                                                )}
                                            >
                                                <div className="flex items-center justify-between">
                                                    <span
                                                        className={cn(
                                                            'text-xs',
                                                            isOutsideMonth &&
                                                                'text-muted-foreground',
                                                            isToday &&
                                                                'flex size-5 items-center justify-center rounded-full bg-primary font-medium text-primary-foreground',
                                                        )}
                                                    >
                                                        {Number(
                                                            day.slice(8, 10),
                                                        )}
                                                    </span>
                                                    {can.create && (
                                                        <Link
                                                            href={create({
                                                                query: {
                                                                    date: `${day}T09:00`,
                                                                },
                                                            })}
                                                            className="text-muted-foreground hover:text-foreground"
                                                        >
                                                            <Plus className="size-3" />
                                                        </Link>
                                                    )}
                                                </div>
                                                <div className="mt-1 space-y-1">
                                                    {dayAppointments
                                                        .slice(0, 3)
                                                        .map((appointment) => (
                                                            <Link
                                                                key={
                                                                    appointment.id
                                                                }
                                                                href={edit(
                                                                    appointment.id,
                                                                )}
                                                                className="block truncate rounded bg-accent px-1 py-0.5 text-xs hover:bg-accent/80"
                                                            >
                                                                {formatOrgTime(
                                                                    appointment.scheduled_start_at,
                                                                    timezone,
                                                                )}{' '}
                                                                {
                                                                    appointment
                                                                        .customer
                                                                        ?.name
                                                                }
                                                            </Link>
                                                        ))}
                                                    {dayAppointments.length >
                                                        3 && (
                                                        <div className="text-xs text-muted-foreground">
                                                            +
                                                            {dayAppointments.length -
                                                                3}{' '}
                                                            autre(s)
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Mobile: vertical agenda — only days with at least one appointment are
                            listed, in chronological order, to stay browsable without excessive
                            scrolling. */}
                        <div className="space-y-3 md:hidden">
                            {days.every(
                                (day) => (byDay.get(day) ?? []).length === 0,
                            ) && (
                                <p className="px-1 text-sm text-muted-foreground">
                                    Aucune mission ce mois-ci.
                                </p>
                            )}
                            {days.map((day) => {
                                const dayAppointments = byDay.get(day) ?? [];

                                if (dayAppointments.length === 0) {
                                    return null;
                                }

                                const isToday =
                                    day ===
                                    new Date().toISOString().slice(0, 10);

                                return (
                                    <Card
                                        key={day}
                                        className={cn(
                                            isToday && 'border-primary',
                                        )}
                                    >
                                        <CardContent className="space-y-2 p-3">
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm font-medium">
                                                    {new Date(
                                                        `${day}T00:00:00`,
                                                    ).toLocaleDateString(
                                                        'fr-FR',
                                                        {
                                                            weekday: 'long',
                                                            day: 'numeric',
                                                            month: 'short',
                                                        },
                                                    )}
                                                </span>
                                                {can.create && (
                                                    <Link
                                                        href={create({
                                                            query: {
                                                                date: `${day}T09:00`,
                                                            },
                                                        })}
                                                        className="text-muted-foreground hover:text-foreground"
                                                    >
                                                        <Plus className="size-4" />
                                                    </Link>
                                                )}
                                            </div>
                                            {dayAppointments.map(
                                                (appointment) => (
                                                    <Link
                                                        key={appointment.id}
                                                        href={edit(
                                                            appointment.id,
                                                        )}
                                                        className="block rounded bg-accent px-2 py-1 text-xs hover:bg-accent/80"
                                                    >
                                                        <div className="font-medium">
                                                            {formatOrgTime(
                                                                appointment.scheduled_start_at,
                                                                timezone,
                                                            )}{' '}
                                                            {
                                                                appointment
                                                                    .customer
                                                                    ?.name
                                                            }
                                                        </div>
                                                        <div className="text-muted-foreground">
                                                            {
                                                                appointment
                                                                    .service
                                                                    ?.name
                                                            }
                                                        </div>
                                                    </Link>
                                                ),
                                            )}
                                        </CardContent>
                                    </Card>
                                );
                            })}
                        </div>
                    </>
                )}

                {range.view === 'week' && (
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-7">
                        {days.map((day) => {
                            const dayAppointments = byDay.get(day) ?? [];
                            const isToday =
                                day === new Date().toISOString().slice(0, 10);

                            return (
                                <Card
                                    key={day}
                                    className={cn(isToday && 'border-primary')}
                                >
                                    <CardContent className="space-y-2 p-3">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-medium">
                                                {new Date(
                                                    `${day}T00:00:00`,
                                                ).toLocaleDateString('fr-FR', {
                                                    weekday: 'short',
                                                    day: 'numeric',
                                                })}
                                            </span>
                                            {can.create && (
                                                <Link
                                                    href={create({
                                                        query: {
                                                            date: `${day}T09:00`,
                                                        },
                                                    })}
                                                    className="text-muted-foreground hover:text-foreground"
                                                >
                                                    <Plus className="size-3" />
                                                </Link>
                                            )}
                                        </div>
                                        {dayAppointments.length === 0 && (
                                            <p className="text-xs text-muted-foreground">
                                                Rien de planifié
                                            </p>
                                        )}
                                        {dayAppointments.map((appointment) => (
                                            <Link
                                                key={appointment.id}
                                                href={edit(appointment.id)}
                                                className="block rounded bg-accent px-2 py-1 text-xs hover:bg-accent/80"
                                            >
                                                <div className="font-medium">
                                                    {formatOrgTime(
                                                        appointment.scheduled_start_at,
                                                        timezone,
                                                    )}{' '}
                                                    {appointment.customer?.name}
                                                </div>
                                                <div className="text-muted-foreground">
                                                    {appointment.service?.name}
                                                </div>
                                            </Link>
                                        ))}
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                )}

                {range.view === 'day' && (
                    <Card>
                        <CardContent className="space-y-2 p-4">
                            <div className="flex items-center justify-between">
                                <span className="font-medium">
                                    {new Date(
                                        `${range.date}T00:00:00`,
                                    ).toLocaleDateString('fr-FR', {
                                        weekday: 'long',
                                        day: 'numeric',
                                        month: 'long',
                                    })}
                                </span>
                                {can.create && (
                                    <Button variant="outline" size="sm" asChild>
                                        <Link
                                            href={create({
                                                query: {
                                                    date: `${range.date}T09:00`,
                                                },
                                            })}
                                        >
                                            <Plus />
                                            Ajouter
                                        </Link>
                                    </Button>
                                )}
                            </div>

                            {(byDay.get(range.date) ?? []).length === 0 && (
                                <p className="text-sm text-muted-foreground">
                                    Aucune mission ce jour-là.
                                </p>
                            )}

                            <ul className="divide-y">
                                {(byDay.get(range.date) ?? []).map(
                                    (appointment) => (
                                        <li
                                            key={appointment.id}
                                            className="py-2"
                                        >
                                            <Link
                                                href={edit(appointment.id)}
                                                className="flex items-center justify-between gap-4 hover:underline"
                                            >
                                                <div>
                                                    <div className="font-medium">
                                                        {formatOrgTime(
                                                            appointment.scheduled_start_at,
                                                            timezone,
                                                        )}{' '}
                                                        —{' '}
                                                        {
                                                            appointment.customer
                                                                ?.name
                                                        }
                                                    </div>
                                                    <div className="text-sm text-muted-foreground">
                                                        {
                                                            appointment.service
                                                                ?.name
                                                        }
                                                        {(
                                                            appointment.assigned_members ??
                                                            []
                                                        ).length > 0 &&
                                                            ` — ${(
                                                                appointment.assigned_members ??
                                                                []
                                                            )
                                                                .map(
                                                                    (member) =>
                                                                        member
                                                                            .user
                                                                            .name,
                                                                )
                                                                .join(', ')}`}
                                                    </div>
                                                </div>
                                                <AppointmentStatusBadge
                                                    status={appointment.status}
                                                />
                                            </Link>
                                        </li>
                                    ),
                                )}
                            </ul>
                        </CardContent>
                    </Card>
                )}
            </div>
        </>
    );
}

AppointmentsCalendar.layout = {
    breadcrumbs: [
        { title: 'Missions', href: index() },
        { title: 'Calendrier', href: '#' },
    ],
};
