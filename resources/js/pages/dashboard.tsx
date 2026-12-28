import { Head, Link, usePage } from '@inertiajs/react';
import {
    Building2,
    Calendar,
    CheckCircle2,
    ClipboardCheck,
    Clock,
    FileWarning,
    Plus,
    Users,
} from 'lucide-react';
import Heading from '@/components/heading';
import { AnimatedCounter } from '@/components/animated-counter';
import { AppointmentTransitionActions } from '@/components/appointments/appointment-transition-actions';
import { AppointmentStatusBadge } from '@/components/appointments/appointment-status-badge';
import { InviteCollaboratorDialog } from '@/components/organization/invite-collaborator-dialog';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { useInitials } from '@/hooks/use-initials';
import { useOrganizationTimezone } from '@/hooks/use-organization-timezone';
import { useAppLanguage } from '@/lib/app-i18n';
import { formatMoney } from '@/lib/currency';
import { formatOrgDate, formatOrgDateTime } from '@/lib/datetime';
import { formatPlanUsage } from '@/lib/plan-limits';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes';
import {
    index as appointmentsIndex,
    create as createAppointment,
} from '@/routes/appointments';
import { index as billingIndex } from '@/routes/billing';
import { index as invoicesIndex } from '@/routes/invoices';
import { create as createOrganization } from '@/routes/organization';
import { collaborators, edit as editOrganization } from '@/routes/organization';
import type { Appointment } from '@/types';

type ActivityEntry = {
    id: number;
    action: string;
    description: string | null;
    created_at: string;
    user: { id: number; name: string } | null;
};

type WelcomeData = {
    first_name: string;
    today: string;
    plan: 'starter' | 'growth' | 'pro' | null;
    plan_label: string | null;
    appointments_used: number;
    appointments_limit: number | null;
    // `null` = masqué (pas d'accès à la page Équipe), jamais "aucune limite" — distinct de
    // `employees_limit: null` qui, lui, veut bien dire "illimité" (formule Pro).
    employees_used: number | null;
    employees_limit: number | null;
    can_create_appointment: boolean;
};

type KpiData = {
    today: number;
    completed_this_month: number;
    in_progress: number;
    to_follow_up: number;
};

type EmployeeRow = {
    id: number;
    role: string;
    status: string;
    completed_appointments_count: number;
    user: { id: number; name: string };
};

type WeeklyActivityPoint = {
    date: string;
    label: string;
    count: number;
};

type Props = {
    stats?: {
        members_count: number;
        pending_invitations_count: number;
        unpaid_invoices_count?: number;
        revenue_collected_this_month?: string;
        currency?: string;
    };
    recentActivity?: ActivityEntry[];
    welcome?: WelcomeData;
    kpis?: KpiData;
    todaysAppointments?: Appointment[];
    employees?: EmployeeRow[];
    weeklyActivity?: WeeklyActivityPoint[];
};

function EmptyOrganizationState() {
    const { strings } = useAppLanguage();
    const t = strings.dashboard;

    return (
        <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed py-16 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Building2 className="size-6" />
            </div>
            <div className="space-y-1">
                <h2 className="text-lg font-semibold">{t.emptyOrgTitle}</h2>
                <p className="mx-auto max-w-sm text-sm text-muted-foreground">
                    {t.emptyOrgDescription}
                </p>
            </div>
            <Button asChild>
                <Link href={createOrganization()}>{t.emptyOrgCta}</Link>
            </Button>
        </div>
    );
}

function ActivityRow({ entry }: { entry: ActivityEntry }) {
    const getInitials = useInitials();
    const timezone = useOrganizationTimezone();
    const { strings } = useAppLanguage();
    const t = strings.dashboard;
    const activityLabels: Record<string, string> = {
        'organization.created': t.activityCreatedOrg,
        'invitation.created': t.activityInvited,
        'invitation.resent': t.activityResentInvite,
        'invitation.revoked': t.activityRevokedInvite,
        'invitation.accepted': t.activityJoined,
        'member.role_updated': t.activityRoleUpdated,
        'member.deactivated': t.activityDeactivated,
        'member.reactivated': t.activityReactivated,
    };
    const label = activityLabels[entry.action] ?? entry.action;

    return (
        <div className="flex items-start gap-3 py-3">
            <Avatar className="size-8 shrink-0">
                <AvatarFallback className="bg-muted text-xs">
                    {entry.user ? getInitials(entry.user.name) : '—'}
                </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
                <p className="text-sm break-words">
                    <span className="font-medium">
                        {entry.user?.name ?? t.systemUser}
                    </span>{' '}
                    <span className="text-muted-foreground">{label}</span>
                </p>
                {entry.description && (
                    <p className="truncate text-xs text-muted-foreground">
                        {entry.description}
                    </p>
                )}
                <span className="block text-xs text-muted-foreground sm:hidden">
                    {formatOrgDateTime(entry.created_at, timezone)}
                </span>
            </div>
            <span className="hidden shrink-0 text-xs text-muted-foreground sm:block">
                {formatOrgDateTime(entry.created_at, timezone)}
            </span>
        </div>
    );
}

const PLAN_LIMIT_PROGRESS_COLOR = (used: number, limit: number | null) => {
    if (limit === null) {
        return 'bg-success';
    }

    const ratio = used / limit;

    if (ratio >= 1) {
        return 'bg-destructive';
    }

    if (ratio >= 0.8) {
        return 'bg-warning';
    }

    return 'bg-success';
};

function WelcomeBanner({ welcome }: { welcome: WelcomeData }) {
    const { strings } = useAppLanguage();
    const t = strings.dashboard;
    const { appointments_used: used, appointments_limit: limit } = welcome;
    const atLimit = limit !== null && used >= limit;
    const progressPercent =
        limit !== null ? Math.min(100, Math.round((used / limit) * 100)) : 0;

    return (
        <div className="relative animate-fade-in-up overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br from-primary/85 via-primary/80 to-cyan-strong/85 p-6 text-primary-foreground shadow-glow backdrop-blur-xl backdrop-saturate-150 sm:p-8">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-16 -right-16 size-64 rounded-full bg-white/10 blur-2xl"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-20 -left-10 size-72 rounded-full bg-white/10 blur-3xl"
            />

            <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                <div>
                    <p className="text-sm text-primary-foreground/80">
                        {formatOrgDate(`${welcome.today}T00:00:00Z`, 'UTC')}
                    </p>
                    <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
                        {t.greeting.replace('{name}', welcome.first_name)}
                    </h1>

                    {welcome.plan_label && (
                        <div className="mt-5 max-w-sm">
                            <div className="flex items-center justify-between text-sm">
                                <span className="font-medium">
                                    {t.planLabelPrefix}{' '}
                                    {welcome.plan_label.toUpperCase()} — {used}
                                    {limit !== null ? ` / ${limit}` : ''}{' '}
                                    {t.jobsUsed}
                                </span>
                            </div>
                            {limit !== null && (
                                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/20">
                                    <div
                                        className={cn(
                                            'h-full rounded-full transition-all',
                                            PLAN_LIMIT_PROGRESS_COLOR(
                                                used,
                                                limit,
                                            ),
                                        )}
                                        style={{ width: `${progressPercent}%` }}
                                    />
                                </div>
                            )}
                            {atLimit && (
                                <p className="mt-2 text-sm font-semibold text-primary-foreground">
                                    {t.atLimit}
                                </p>
                            )}
                            {welcome.employees_used !== null && (
                                <p className="mt-2 text-sm text-primary-foreground/90">
                                    {formatPlanUsage(
                                        welcome.employees_used,
                                        welcome.employees_limit,
                                        t.employeesUsed,
                                        strings.organizationChoosePlan
                                            .unlimited,
                                    )}
                                </p>
                            )}
                        </div>
                    )}
                </div>

                {welcome.can_create_appointment && (
                    <Button
                        size="lg"
                        variant="secondary"
                        className="h-12 shrink-0 bg-primary-foreground text-primary hover:bg-primary-foreground/90"
                        asChild
                    >
                        <Link
                            href={
                                atLimit ? billingIndex() : createAppointment()
                            }
                        >
                            <Plus />
                            {atLimit ? t.viewPlans : t.createJob}
                        </Link>
                    </Button>
                )}
            </div>
        </div>
    );
}

function KpiCard({
    title,
    value,
    icon: Icon,
    colorClass,
    href,
    showAlert,
    staggerIndex = 0,
}: {
    title: string;
    value: number;
    icon: typeof Calendar;
    colorClass: string;
    href: string;
    showAlert?: boolean;
    staggerIndex?: number;
}) {
    return (
        <Link
            href={href}
            className="group press-scale animate-fade-in-up rounded-2xl glass-surface p-5 transition-shadow hover:shadow-md"
            style={{ animationDelay: `${staggerIndex * 80}ms` }}
        >
            <div className="flex items-center justify-between">
                <span
                    className={cn(
                        'flex size-10 items-center justify-center rounded-full',
                        colorClass,
                    )}
                >
                    <Icon className="size-5" />
                </span>
                {showAlert && value > 0 && (
                    <span className="size-2.5 rounded-full bg-destructive" />
                )}
            </div>
            <p className="mt-4 text-[28px] leading-none font-semibold text-foreground sm:text-[32px]">
                <AnimatedCounter value={value} />
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{title}</p>
        </Link>
    );
}

const STATUS_DOT: Record<string, string> = {
    scheduled: 'bg-muted-foreground',
    confirmed: 'bg-muted-foreground',
    in_progress: 'bg-warning',
    completed: 'bg-info',
    cancelled: 'bg-destructive',
    no_show: 'bg-destructive',
};

function TodaysMissionCard({
    appointment,
    timezone,
}: {
    appointment: Appointment;
    timezone: string;
}) {
    const assignedMember = appointment.assigned_members?.[0];
    const getInitials = useInitials();
    const { strings } = useAppLanguage();
    const t = strings.dashboard;

    return (
        <div className="rounded-xl border bg-card p-4">
            <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                    <span
                        className={cn(
                            'mt-1.5 size-2 shrink-0 rounded-full',
                            STATUS_DOT[appointment.status],
                        )}
                    />
                    <div>
                        <p className="font-medium text-foreground">
                            {appointment.title}
                        </p>
                        <p className="text-sm text-muted-foreground">
                            {appointment.customer?.address ?? t.noAddressOnFile}
                        </p>
                    </div>
                </div>
                <AppointmentStatusBadge status={appointment.status} />
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                    <Clock className="size-3.5" />
                    {
                        formatOrgDateTime(
                            appointment.scheduled_start_at,
                            timezone,
                        ).split(', ')[1]
                    }
                    {appointment.started_at &&
                        ` (${t.started} ${formatOrgDateTime(appointment.started_at, timezone).split(', ')[1]})`}
                </span>

                {assignedMember && (
                    <span className="flex items-center gap-2">
                        <Avatar className="size-5">
                            <AvatarFallback className="text-[10px]">
                                {getInitials(assignedMember.user.name)}
                            </AvatarFallback>
                        </Avatar>
                        {assignedMember.user.name}
                    </span>
                )}
            </div>

            <div className="mt-3">
                <AppointmentTransitionActions appointment={appointment} />
            </div>
        </div>
    );
}

function WeeklyActivityChart({ data }: { data: WeeklyActivityPoint[] }) {
    const max = Math.max(1, ...data.map((point) => point.count));

    return (
        <div className="flex h-40 items-end justify-between gap-2 sm:gap-4">
            {data.map((point) => (
                <div
                    key={point.date}
                    className="flex flex-1 flex-col items-center gap-2"
                >
                    <span className="text-xs font-medium text-muted-foreground">
                        {point.count}
                    </span>
                    <div className="flex h-28 w-full items-end overflow-hidden rounded-md bg-muted">
                        <div
                            className="w-full rounded-md bg-primary transition-all"
                            style={{
                                height: `${Math.max(4, (point.count / max) * 100)}%`,
                            }}
                        />
                    </div>
                    <span className="text-xs text-muted-foreground">
                        {point.label}
                    </span>
                </div>
            ))}
        </div>
    );
}

export default function Dashboard({
    stats,
    recentActivity = [],
    welcome,
    kpis,
    todaysAppointments = [],
    employees = [],
    weeklyActivity = [],
}: Props) {
    const { organization } = usePage().props;
    const timezone = useOrganizationTimezone();
    const getInitials = useInitials();
    const { strings } = useAppLanguage();
    const t = strings.dashboard;

    return (
        <>
            <Head title="Dashboard" />

            <div className="min-w-0 space-y-6">
                {!organization ? (
                    <>
                        <Heading title={t.welcomeTitle} />
                        <EmptyOrganizationState />
                    </>
                ) : (
                    <>
                        {welcome && <WelcomeBanner welcome={welcome} />}

                        {kpis && (
                            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                                <KpiCard
                                    staggerIndex={0}
                                    title={t.jobsToday}
                                    value={kpis.today}
                                    icon={Calendar}
                                    colorClass="bg-info/15 text-info"
                                    href={
                                        appointmentsIndex({
                                            query: {
                                                date_from: welcome?.today,
                                                date_to: welcome?.today,
                                            },
                                        }).url
                                    }
                                />
                                <KpiCard
                                    staggerIndex={1}
                                    title={t.completedThisMonth}
                                    value={kpis.completed_this_month}
                                    icon={CheckCircle2}
                                    colorClass="bg-success/15 text-success"
                                    href={
                                        appointmentsIndex({
                                            query: { status: 'completed' },
                                        }).url
                                    }
                                />
                                <KpiCard
                                    staggerIndex={2}
                                    title={t.inProgress}
                                    value={kpis.in_progress}
                                    icon={Clock}
                                    colorClass="bg-warning/15 text-warning"
                                    href={
                                        appointmentsIndex({
                                            query: { status: 'in_progress' },
                                        }).url
                                    }
                                />
                                <KpiCard
                                    staggerIndex={3}
                                    title={t.needsReport}
                                    value={kpis.to_follow_up}
                                    icon={ClipboardCheck}
                                    colorClass="bg-chart-4/15 text-chart-4"
                                    href={
                                        appointmentsIndex({
                                            query: { without_report: 1 },
                                        }).url
                                    }
                                    showAlert
                                />
                            </div>
                        )}

                        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                            <Card
                                className={cn(
                                    'min-w-0 animate-fade-in-up rounded-2xl',
                                    organization.canManageCollaborators &&
                                        'xl:col-span-2',
                                )}
                                style={{ animationDelay: '320ms' }}
                            >
                                <CardHeader>
                                    <CardTitle className="text-xl">
                                        {t.todaysJobs}
                                    </CardTitle>
                                    <CardDescription>
                                        {todaysAppointments.length}{' '}
                                        {t.jobsScheduledToday}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    {todaysAppointments.length === 0 ? (
                                        <p className="py-8 text-center text-sm text-muted-foreground">
                                            {t.noJobsToday}
                                        </p>
                                    ) : (
                                        todaysAppointments.map(
                                            (appointment) => (
                                                <TodaysMissionCard
                                                    key={appointment.id}
                                                    appointment={appointment}
                                                    timezone={timezone}
                                                />
                                            ),
                                        )
                                    )}
                                </CardContent>
                            </Card>

                            {/* Même Policy que `/organization/collaborators`
                                (`OrganizationMemberPolicy::viewAny`, owner/manager uniquement) —
                                le contrôleur n'envoie déjà plus `employees`/`stats.members_count`
                                à l'employee, ce `canManageCollaborators` (prop globale partagée,
                                jamais dupliquée) ne fait que décider de l'affichage de la carte,
                                jamais de la permission elle-même. */}
                            {organization.canManageCollaborators && (
                                <Card
                                    className="min-w-0 animate-fade-in-up rounded-2xl"
                                    style={{ animationDelay: '400ms' }}
                                >
                                    <CardHeader className="flex flex-row items-center justify-between">
                                        <div>
                                            <CardTitle className="text-xl">
                                                {t.myEmployees}
                                            </CardTitle>
                                            <CardDescription>
                                                {stats?.members_count ?? 0}{' '}
                                                {t.active}
                                            </CardDescription>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="space-y-3">
                                        {employees.length === 0 ? (
                                            <p className="py-4 text-center text-sm text-muted-foreground">
                                                {t.noTeamMembers}
                                            </p>
                                        ) : (
                                            employees.map((employee) => (
                                                <div
                                                    key={employee.id}
                                                    className="flex items-center justify-between gap-3 rounded-lg border p-3"
                                                >
                                                    <div className="flex min-w-0 items-center gap-3">
                                                        <Avatar className="size-9">
                                                            <AvatarFallback>
                                                                {getInitials(
                                                                    employee
                                                                        .user
                                                                        .name,
                                                                )}
                                                            </AvatarFallback>
                                                        </Avatar>
                                                        <div className="min-w-0">
                                                            <p className="truncate text-sm font-medium">
                                                                {
                                                                    employee
                                                                        .user
                                                                        .name
                                                                }
                                                            </p>
                                                            <p className="text-xs text-muted-foreground">
                                                                {
                                                                    employee.completed_appointments_count
                                                                }{' '}
                                                                {
                                                                    t.completedSuffix
                                                                }
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <Badge
                                                        variant={
                                                            employee.status ===
                                                            'active'
                                                                ? 'success'
                                                                : 'outline'
                                                        }
                                                        className="shrink-0"
                                                    >
                                                        {employee.status ===
                                                        'active'
                                                            ? t.employeeActive
                                                            : t.employeeSuspended}
                                                    </Badge>
                                                </div>
                                            ))
                                        )}

                                        <div className="flex flex-col gap-2 pt-2">
                                            <Button variant="outline" asChild>
                                                <Link href={collaborators()}>
                                                    <Users />
                                                    {t.viewAll}
                                                </Link>
                                            </Button>
                                            {organization.canManageCollaborators && (
                                                <InviteCollaboratorDialog />
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            )}
                        </div>

                        <Card
                            className="animate-fade-in-up rounded-2xl"
                            style={{ animationDelay: '480ms' }}
                        >
                            <CardHeader>
                                <CardTitle className="text-xl">
                                    {t.activityLast7Days}
                                </CardTitle>
                                <CardDescription>
                                    {t.jobsCompletedPerDay}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                {weeklyActivity.length > 0 && (
                                    <WeeklyActivityChart
                                        data={weeklyActivity}
                                    />
                                )}
                            </CardContent>
                        </Card>

                        {organization.canManageInvoices && (
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <Card
                                    className="min-w-0 animate-fade-in-up rounded-2xl"
                                    style={{ animationDelay: '480ms' }}
                                >
                                    <CardHeader className="flex flex-row items-center justify-between">
                                        <div className="min-w-0">
                                            <CardDescription>
                                                {t.unpaidInvoices}
                                            </CardDescription>
                                            <CardTitle className="text-3xl">
                                                <AnimatedCounter
                                                    value={
                                                        stats?.unpaid_invoices_count ??
                                                        0
                                                    }
                                                />
                                            </CardTitle>
                                        </div>
                                        <Link
                                            href={invoicesIndex()}
                                            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-destructive/15 text-destructive"
                                        >
                                            <FileWarning className="size-5" />
                                        </Link>
                                    </CardHeader>
                                </Card>

                                <Card
                                    className="min-w-0 animate-fade-in-up rounded-2xl"
                                    style={{ animationDelay: '540ms' }}
                                >
                                    <CardHeader>
                                        <CardDescription>
                                            {t.collectedThisMonth}
                                        </CardDescription>
                                        <CardTitle className="text-3xl">
                                            {formatMoney(
                                                stats?.revenue_collected_this_month ??
                                                    0,
                                                stats?.currency ?? 'USD',
                                            )}
                                        </CardTitle>
                                    </CardHeader>
                                </Card>
                            </div>
                        )}

                        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                            <Card
                                className="min-w-0 animate-fade-in-up rounded-2xl lg:col-span-2"
                                style={{ animationDelay: '600ms' }}
                            >
                                <CardHeader>
                                    <CardTitle className="text-base">
                                        {t.recentActivity}
                                    </CardTitle>
                                    <CardDescription>
                                        {t.latestActions}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    {recentActivity.length === 0 ? (
                                        <p className="py-8 text-center text-sm text-muted-foreground">
                                            {t.noActivityYet}
                                        </p>
                                    ) : (
                                        <div className="divide-y">
                                            {recentActivity.map((entry) => (
                                                <ActivityRow
                                                    key={entry.id}
                                                    entry={entry}
                                                />
                                            ))}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>

                            {organization.role !== 'employee' && (
                                <Card
                                    className="min-w-0 animate-fade-in-up rounded-2xl"
                                    style={{ animationDelay: '660ms' }}
                                >
                                    <CardHeader>
                                        <CardTitle className="text-base">
                                            {t.quickActions}
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="flex flex-col gap-2">
                                        {organization.canManageCollaborators && (
                                            <Button
                                                variant="outline"
                                                asChild
                                                className="justify-start"
                                            >
                                                <Link href={collaborators()}>
                                                    <Users />
                                                    {t.manageTeamMembers}
                                                </Link>
                                            </Button>
                                        )}
                                        <Button
                                            variant="outline"
                                            asChild
                                            className="justify-start"
                                        >
                                            <Link href={editOrganization()}>
                                                <Building2 />
                                                {t.organizationSettings}
                                            </Link>
                                        </Button>
                                    </CardContent>
                                </Card>
                            )}
                        </div>
                    </>
                )}
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
