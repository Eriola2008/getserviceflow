import { Head, Link, router } from '@inertiajs/react';
import {
    CalendarClock,
    CheckCircle2,
    ChevronRight,
    FileText,
    MapPin,
    MessageCircle,
    Navigation,
    Plus,
    Receipt,
    Search,
    Sparkles,
    Wrench,
    XCircle,
} from 'lucide-react';
import { useState } from 'react';
import {
    AppointmentStatusBadge,
    getAppointmentStatusLabels,
} from '@/components/appointments/appointment-status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { useOrganizationTimezone } from '@/hooks/use-organization-timezone';
import { useAppLanguage } from '@/lib/app-i18n';
import { formatMoney } from '@/lib/currency';
import { formatJobCardDateTime, formatJobCountdown } from '@/lib/datetime';
import { serviceIcon } from '@/lib/service-catalog';
import { create as createRequest } from '@/routes/client/appointment-requests';
import appointmentRoutes, {
    confirm,
    requestCancellation,
    requestReschedule,
    show as showAppointment,
} from '@/routes/client/appointments';
import contracts from '@/routes/client/contracts';
import invoices from '@/routes/client/invoices';
import type { AppointmentStatusValue } from '@/types';

type PopularService = {
    id: number;
    name: string;
    icon: string | null;
};

type Props = {
    customer: { name: string; first_name: string; email: string | null };
    upcomingJobsCount: number;
    activeContractsCount: number;
    unpaidInvoicesCount: number;
    awaitingConfirmationCount: number;
    nextAppointment: {
        id: number;
        title: string;
        service_name: string | null;
        scheduled_start_at: string;
        status: AppointmentStatusValue;
        status_label: string;
        address: string | null;
        assigned_member: string | null;
        estimated_price: string | null;
        currency: string | null;
        can: {
            confirm: boolean;
            requestReschedule: boolean;
            requestCancellation: boolean;
        };
    } | null;
    popularServices: PopularService[];
};

/**
 * The client's mental model stays the simple 4-step timeline above — `awaiting_validation`
 * (Lot 1, 2026-12-25) is an internal admin-review state between the employee finishing and the
 * owner/manager signing off, never surfaced to the client as a distinct step or status label: it
 * displays identically to `in_progress` until validated, at which point it jumps straight to
 * `completed` (and only then does the client get notified).
 */
function clientDisplayStatus(
    status: AppointmentStatusValue,
): AppointmentStatusValue {
    return status === 'awaiting_validation' ? 'in_progress' : status;
}

export default function ClientDashboard({
    customer,
    upcomingJobsCount,
    activeContractsCount,
    unpaidInvoicesCount,
    awaitingConfirmationCount,
    nextAppointment,
    popularServices,
}: Props) {
    const timezone = useOrganizationTimezone();
    const { strings } = useAppLanguage();
    const t = strings.clientDashboard;
    const statusLabels = getAppointmentStatusLabels(strings.appointmentStatus);
    const TIMELINE_STEPS: { status: string; label: string }[] = [
        { status: 'scheduled', label: statusLabels.scheduled },
        { status: 'confirmed', label: statusLabels.confirmed },
        { status: 'in_progress', label: statusLabels.in_progress },
        { status: 'completed', label: statusLabels.completed },
    ];
    const QUICK_LINKS = [
        {
            key: 'myServices',
            label: strings.clientNav.myServices,
            href: appointmentRoutes.index(),
            icon: Wrench,
            count: upcomingJobsCount,
        },
        {
            key: 'contracts',
            label: strings.clientNav.contracts,
            href: contracts.index(),
            icon: FileText,
            count: activeContractsCount,
        },
        {
            key: 'invoices',
            label: strings.clientNav.invoices,
            href: invoices.index(),
            icon: Receipt,
            count: unpaidInvoicesCount,
        },
    ];
    const [search, setSearch] = useState('');
    const [rescheduling, setRescheduling] = useState(false);
    const [cancelling, setCancelling] = useState(false);
    const [messaging, setMessaging] = useState(false);
    const [reason, setReason] = useState('');
    const [messageBody, setMessageBody] = useState('');
    const [processing, setProcessing] = useState(false);

    const requiredActionsCount =
        unpaidInvoicesCount + awaitingConfirmationCount;
    const nextAppointmentDisplayStatus = nextAppointment
        ? clientDisplayStatus(nextAppointment.status)
        : null;
    const currentStepIndex = nextAppointmentDisplayStatus
        ? TIMELINE_STEPS.findIndex(
              (step) => step.status === nextAppointmentDisplayStatus,
          )
        : -1;
    const initial = customer.first_name.charAt(0).toUpperCase();

    function submitSearch() {
        router.visit(
            createRequest({
                query: search.trim() === '' ? {} : { q: search.trim() },
            }).url,
        );
    }

    function submitConfirm() {
        if (!nextAppointment) return;
        setProcessing(true);
        router.post(
            confirm(nextAppointment.id).url,
            {},
            { preserveScroll: true, onFinish: () => setProcessing(false) },
        );
    }

    function submitReschedule() {
        if (!nextAppointment) return;
        setProcessing(true);
        router.post(
            requestReschedule(nextAppointment.id).url,
            { reason },
            {
                preserveScroll: true,
                onFinish: () => {
                    setProcessing(false);
                    setRescheduling(false);
                    setReason('');
                },
            },
        );
    }

    function submitCancellation() {
        if (!nextAppointment) return;
        setProcessing(true);
        router.post(
            requestCancellation(nextAppointment.id).url,
            { reason },
            {
                preserveScroll: true,
                onFinish: () => {
                    setProcessing(false);
                    setCancelling(false);
                    setReason('');
                },
            },
        );
    }

    function submitMessage() {
        if (!nextAppointment || messageBody.trim() === '') return;
        setProcessing(true);
        router.post(
            appointmentRoutes.messages.store(nextAppointment.id).url,
            { body: messageBody },
            {
                preserveScroll: true,
                onFinish: () => {
                    setProcessing(false);
                    setMessaging(false);
                    setMessageBody('');
                },
            },
        );
    }

    return (
        <>
            <Head title={strings.clientNav.home} />

            <div className="space-y-8">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-lg font-bold text-primary">
                            {initial}
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">
                                {t.hello}
                            </p>
                            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                                {customer.first_name}
                            </h1>
                        </div>
                    </div>
                    <Button asChild size="lg" className="shadow-sm">
                        <Link href={createRequest()}>
                            <Plus />
                            {t.newServiceRequest}
                        </Link>
                    </Button>
                </div>

                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        submitSearch();
                    }}
                    className="relative"
                >
                    <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder={t.searchPlaceholder}
                        className="h-12 rounded-2xl border-border bg-card pl-11 text-base shadow-sm"
                    />
                </form>

                {nextAppointment ? (
                    <Card className="animate-fade-in-up rounded-2xl border-border shadow-md">
                        <CardContent className="space-y-5 p-6">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="text-xs font-semibold tracking-wide text-primary uppercase">
                                        {t.nextService}
                                    </p>
                                    <h2 className="mt-1 text-xl font-bold text-foreground sm:text-2xl">
                                        {nextAppointment.service_name ??
                                            nextAppointment.title}
                                    </h2>
                                    <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
                                        <CalendarClock className="size-4" />
                                        {formatJobCountdown(
                                            nextAppointment.scheduled_start_at,
                                            timezone,
                                        )}{' '}
                                        ·{' '}
                                        {formatJobCardDateTime(
                                            nextAppointment.scheduled_start_at,
                                            timezone,
                                        )}
                                    </p>
                                </div>
                                <AppointmentStatusBadge
                                    status={
                                        nextAppointmentDisplayStatus ??
                                        nextAppointment.status
                                    }
                                />
                            </div>

                            {currentStepIndex >= 0 && (
                                <div className="flex items-center">
                                    {TIMELINE_STEPS.map((step, index) => (
                                        <div
                                            key={step.status}
                                            className="flex flex-1 items-center last:flex-none"
                                        >
                                            <div className="flex flex-col items-center gap-1.5">
                                                <div
                                                    className={
                                                        index <=
                                                        currentStepIndex
                                                            ? 'flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground'
                                                            : 'flex size-7 items-center justify-center rounded-full bg-muted text-muted-foreground'
                                                    }
                                                >
                                                    {index <
                                                    currentStepIndex ? (
                                                        <CheckCircle2 className="size-4" />
                                                    ) : (
                                                        <span className="text-xs font-bold">
                                                            {index + 1}
                                                        </span>
                                                    )}
                                                </div>
                                                <span className="max-w-16 text-center text-[11px] font-medium text-muted-foreground">
                                                    {step.label}
                                                </span>
                                            </div>
                                            {index <
                                                TIMELINE_STEPS.length - 1 && (
                                                <div
                                                    className={
                                                        index < currentStepIndex
                                                            ? 'mx-1 h-0.5 flex-1 bg-primary'
                                                            : 'mx-1 h-0.5 flex-1 bg-muted'
                                                    }
                                                />
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}

                            <div className="grid gap-3 rounded-xl bg-secondary/60 p-4 sm:grid-cols-2">
                                {nextAppointment.assigned_member && (
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="flex items-center gap-2.5">
                                            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                                                {nextAppointment.assigned_member
                                                    .charAt(0)
                                                    .toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="text-sm font-semibold text-foreground">
                                                    {
                                                        nextAppointment.assigned_member
                                                    }
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    {t.yourProvider}
                                                </p>
                                            </div>
                                        </div>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setMessaging(true)}
                                        >
                                            <MessageCircle />
                                            {t.message}
                                        </Button>
                                    </div>
                                )}

                                {nextAppointment.address && (
                                    <div className="flex items-center justify-between gap-3">
                                        <p className="flex items-start gap-2 text-sm text-foreground">
                                            <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                                            {nextAppointment.address}
                                        </p>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            asChild
                                        >
                                            <a
                                                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(nextAppointment.address)}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                <Navigation />
                                                {t.directions}
                                            </a>
                                        </Button>
                                    </div>
                                )}

                                {nextAppointment.estimated_price && (
                                    <div className="sm:col-span-2">
                                        <p className="text-sm text-muted-foreground">
                                            {t.estimatedPrice}{' '}
                                            <span className="font-semibold text-foreground">
                                                {formatMoney(
                                                    nextAppointment.estimated_price,
                                                    nextAppointment.currency ??
                                                        'USD',
                                                )}
                                            </span>
                                        </p>
                                    </div>
                                )}
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                {nextAppointment.can.confirm && (
                                    <Button
                                        disabled={processing}
                                        onClick={submitConfirm}
                                    >
                                        {processing && <Spinner />}
                                        <CheckCircle2 />
                                        {t.confirm}
                                    </Button>
                                )}
                                {nextAppointment.can.requestReschedule && (
                                    <Button
                                        variant="outline"
                                        onClick={() => setRescheduling(true)}
                                    >
                                        {t.reschedule}
                                    </Button>
                                )}
                                {nextAppointment.can.requestCancellation && (
                                    <Button
                                        variant="outline"
                                        onClick={() => setCancelling(true)}
                                    >
                                        <XCircle />
                                        {t.cancel}
                                    </Button>
                                )}
                                <Link
                                    href={showAppointment(nextAppointment.id)}
                                    className="ml-auto flex items-center gap-1 text-sm font-semibold text-primary"
                                >
                                    {t.viewDetails}
                                    <ChevronRight className="size-4" />
                                </Link>
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <Card className="rounded-2xl border-dashed border-border shadow-none">
                        {/* A single page-level CTA ("New service request" in the header above) is
                            enough — this empty state stays purely informational, never a second
                            button for the same action. */}
                        <CardContent className="flex flex-col items-center gap-2 py-10 text-center">
                            <div className="flex size-14 items-center justify-center rounded-full bg-secondary">
                                <Sparkles className="size-7 text-primary" />
                            </div>
                            <div>
                                <p className="text-lg font-bold text-foreground">
                                    {t.noServiceScheduled}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    {t.bookWheneverNeeded}
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {requiredActionsCount > 0 && (
                    <div className="space-y-3">
                        <h2 className="text-lg font-bold text-foreground">
                            {t.requiredActions}
                        </h2>
                        <div className="grid gap-3 sm:grid-cols-2">
                            {awaitingConfirmationCount > 0 &&
                                nextAppointment && (
                                    <Link
                                        href={showAppointment(
                                            nextAppointment.id,
                                        )}
                                    >
                                        <Card className="rounded-2xl border-border shadow-sm transition-colors hover:bg-secondary/40">
                                            <CardContent className="flex items-center gap-3 p-4">
                                                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-destructive text-xs font-bold text-destructive-foreground">
                                                    {awaitingConfirmationCount}
                                                </span>
                                                <div>
                                                    <p className="text-sm font-semibold text-foreground">
                                                        {t.confirmYourService}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {
                                                            t.pleaseConfirmScheduledTime
                                                        }
                                                    </p>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </Link>
                                )}
                            {unpaidInvoicesCount > 0 && (
                                <Link href={invoices.index()}>
                                    <Card className="rounded-2xl border-border shadow-sm transition-colors hover:bg-secondary/40">
                                        <CardContent className="flex items-center gap-3 p-4">
                                            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-destructive text-xs font-bold text-destructive-foreground">
                                                {unpaidInvoicesCount}
                                            </span>
                                            <div>
                                                <p className="text-sm font-semibold text-foreground">
                                                    {unpaidInvoicesCount === 1
                                                        ? t.invoiceToPay
                                                        : t.invoicesToPay}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    {t.pleaseArrangePayment}
                                                </p>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </Link>
                            )}
                        </div>
                    </div>
                )}

                {nextAppointment === null && popularServices.length > 0 && (
                    <div className="space-y-3">
                        <h2 className="text-lg font-bold text-foreground">
                            {t.popularServices}
                        </h2>
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                            {popularServices.map((service) => {
                                const Icon = serviceIcon(service.icon);

                                return (
                                    <Link
                                        key={service.id}
                                        href={createRequest({
                                            query: { service: service.id },
                                        })}
                                    >
                                        <Card className="h-full rounded-2xl border-border shadow-sm transition-colors hover:bg-secondary/40">
                                            <CardContent className="flex flex-col items-center gap-2 p-4 text-center">
                                                <div className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                                                    <Icon className="size-5" />
                                                </div>
                                                <p className="text-sm font-semibold text-foreground">
                                                    {service.name}
                                                </p>
                                            </CardContent>
                                        </Card>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-3 gap-3">
                    {QUICK_LINKS.map((link) => {
                        const Icon = link.icon;

                        return (
                            <Link key={link.key} href={link.href}>
                                <Card className="rounded-2xl border-border shadow-sm transition-colors hover:bg-secondary/40">
                                    <CardContent className="flex flex-col items-center gap-2 p-4 text-center">
                                        <Icon className="size-5 text-primary" />
                                        <span className="text-lg font-bold text-foreground">
                                            {link.count}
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

            <Dialog open={rescheduling} onOpenChange={setRescheduling}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {
                                strings.clientAppointmentShow
                                    .rescheduleDialogTitle
                            }
                        </DialogTitle>
                        <DialogDescription>
                            {
                                strings.clientAppointmentShow
                                    .rescheduleDialogDescription
                            }
                        </DialogDescription>
                    </DialogHeader>
                    <Textarea
                        value={reason}
                        onChange={(event) => setReason(event.target.value)}
                        placeholder={
                            strings.clientAppointmentShow.reschedulePlaceholder
                        }
                    />
                    <DialogFooter className="gap-2">
                        <DialogClose asChild>
                            <Button variant="secondary" type="button">
                                {strings.clientAppointmentShow.back}
                            </Button>
                        </DialogClose>
                        <Button
                            disabled={processing}
                            onClick={submitReschedule}
                        >
                            {processing && <Spinner />}
                            {strings.clientAppointmentShow.sendRequest}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={cancelling} onOpenChange={setCancelling}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {strings.clientAppointmentShow.cancelDialogTitle}
                        </DialogTitle>
                        <DialogDescription>
                            {
                                strings.clientAppointmentShow
                                    .cancelDialogDescription
                            }
                        </DialogDescription>
                    </DialogHeader>
                    <Textarea
                        value={reason}
                        onChange={(event) => setReason(event.target.value)}
                        placeholder={
                            strings.clientAppointmentShow.cancelPlaceholder
                        }
                    />
                    <DialogFooter className="gap-2">
                        <DialogClose asChild>
                            <Button variant="secondary" type="button">
                                {strings.clientAppointmentShow.back}
                            </Button>
                        </DialogClose>
                        <Button
                            variant="destructive"
                            disabled={processing}
                            onClick={submitCancellation}
                        >
                            {processing && <Spinner />}
                            {strings.clientAppointmentShow.sendRequest}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={messaging} onOpenChange={setMessaging}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{t.messageProviderTitle}</DialogTitle>
                        <DialogDescription>
                            {t.theyllBeNotified}
                        </DialogDescription>
                    </DialogHeader>
                    <Textarea
                        value={messageBody}
                        onChange={(event) => setMessageBody(event.target.value)}
                        placeholder={
                            strings.clientAppointmentShow.messagePlaceholder
                        }
                        autoFocus
                    />
                    <DialogFooter className="gap-2">
                        <DialogClose asChild>
                            <Button variant="secondary" type="button">
                                {strings.clientAppointmentShow.back}
                            </Button>
                        </DialogClose>
                        <Button
                            disabled={processing || messageBody.trim() === ''}
                            onClick={submitMessage}
                        >
                            {processing && <Spinner />}
                            {strings.common.send}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
