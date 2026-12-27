import { Head, Link, useForm, usePage, usePoll } from '@inertiajs/react';
import { useEffect, useRef } from 'react';
import AppointmentController from '@/actions/App/Http/Controllers/AppointmentController';
import { AppointmentAssignments } from '@/components/appointments/appointment-assignments';
import { AppointmentPhotos } from '@/components/appointments/appointment-photos';
import {
    AppointmentStatusBadge,
    getAppointmentStatusLabels,
} from '@/components/appointments/appointment-status-badge';
import { AppointmentTransitionActions } from '@/components/appointments/appointment-transition-actions';
import { ClientMessagesCard } from '@/components/appointments/client-messages-card';
import { InternalMessagesCard } from '@/components/appointments/internal-messages-card';
import { LiveChronometer } from '@/components/appointments/live-chronometer';
import { PriceAdjustmentCard } from '@/components/appointments/price-adjustment-card';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { useOrganizationTimezone } from '@/hooks/use-organization-timezone';
import { useAppLanguage } from '@/lib/app-i18n';
import { formatOrgDateTime } from '@/lib/datetime';
import { formatMoney } from '@/lib/currency';
import { index } from '@/routes/appointments';
import { create as createReport } from '@/routes/appointments/reports';
import { create as createInvoice } from '@/routes/invoices';
import type { Appointment, AppointmentMemberOption } from '@/types';

type Props = {
    appointment: Appointment;
    members: AppointmentMemberOption[];
};

export default function AppointmentsEdit({ appointment, members }: Props) {
    const timezone = useOrganizationTimezone();
    const { organization } = usePage().props;
    const photosCardRef = useRef<HTMLDivElement>(null);
    const { strings } = useAppLanguage();
    const t = strings.appointmentDetail;
    const appointmentStatusLabels = getAppointmentStatusLabels(
        strings.appointmentStatus,
    );

    // Correctif de précision (2026-12-25) : un nouveau message client, une note interne ou un
    // ajustement de prix doivent apparaître ici sans rechargement manuel.
    usePoll(15000, { only: ['appointment'] });

    // Correctif réel (retour terrain, 2026-12-26) : quand "Start"/"Complete" échoue faute de
    // photo "Before"/"After", le backend redirige ici avec `?focus=photos` plutôt que de laisser
    // l'employé bloqué sur la liste des missions sans savoir où aller — on scrolle directement
    // jusqu'à la carte "Photos" pour qu'il voie le bouton "Take photo".
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);

        if (params.get('focus') === 'photos') {
            photosCardRef.current?.scrollIntoView({
                behavior: 'smooth',
                block: 'center',
            });
        }
    }, []);

    const form = useForm<{
        title: string;
        description: string;
        address: string;
    }>({
        title: appointment.title,
        description: appointment.description ?? '',
        address: appointment.address ?? '',
    });

    function submit() {
        form.patch(AppointmentController.update.url(appointment.id), {
            preserveScroll: true,
        });
    }

    return (
        <>
            <Head title={appointment.title} />

            <div className="space-y-6">
                <div className="flex flex-wrap items-center gap-3">
                    <Heading
                        title={appointment.title}
                        description={`${appointment.customer?.name ?? ''} — ${appointment.service?.name ?? ''}`}
                    />
                    <AppointmentStatusBadge status={appointment.status} />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <AppointmentTransitionActions appointment={appointment} />
                    {appointment.status === 'completed' &&
                        organization?.canManageInvoices && (
                            <Button size="sm" variant="outline" asChild>
                                <Link
                                    href={createInvoice({
                                        query: { appointment: appointment.id },
                                    })}
                                >
                                    {t.createInvoice}
                                </Link>
                            </Button>
                        )}
                </div>

                {appointment.status === 'cancelled' &&
                    appointment.cancellation_reason && (
                        <p className="text-sm text-muted-foreground">
                            {t.cancellationReason}{' '}
                            {appointment.cancellation_reason}
                        </p>
                    )}

                {appointment.rescheduled_to_appointment_id && (
                    <p className="text-sm text-muted-foreground">
                        {t.rescheduledTo}{' '}
                        <Link
                            className="underline"
                            href={AppointmentController.edit.url(
                                appointment.rescheduled_to_appointment_id,
                            )}
                        >
                            {t.aNewJob}
                        </Link>
                        .
                    </p>
                )}

                <div className="grid gap-6 lg:grid-cols-3">
                    <div className="space-y-6 lg:col-span-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>{t.customer}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <dl className="grid gap-4 text-sm sm:grid-cols-2">
                                    <div>
                                        <dt className="text-muted-foreground">
                                            {t.name}
                                        </dt>
                                        <dd className="font-medium">
                                            {appointment.customer?.name ?? '—'}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-muted-foreground">
                                            {t.phone}
                                        </dt>
                                        <dd>
                                            {appointment.customer?.phone ? (
                                                <a
                                                    className="underline"
                                                    href={`tel:${appointment.customer.phone}`}
                                                >
                                                    {appointment.customer.phone}
                                                </a>
                                            ) : (
                                                '—'
                                            )}
                                        </dd>
                                    </div>
                                    <div className="sm:col-span-2">
                                        <dt className="text-muted-foreground">
                                            {t.address}
                                        </dt>
                                        <dd>
                                            {appointment.customer?.address ??
                                                '—'}
                                        </dd>
                                    </div>
                                </dl>
                            </CardContent>
                        </Card>

                        <form
                            onSubmit={(event) => {
                                event.preventDefault();
                                submit();
                            }}
                            className="space-y-6"
                        >
                            <Card>
                                <CardHeader>
                                    <CardTitle>
                                        {t.generalInformation}
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="title">{t.title}</Label>
                                        <Input
                                            id="title"
                                            required
                                            disabled={!appointment.can.update}
                                            value={form.data.title}
                                            onChange={(event) =>
                                                form.setData(
                                                    'title',
                                                    event.target.value,
                                                )
                                            }
                                        />
                                        <InputError
                                            message={form.errors.title}
                                        />
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="description">
                                            {t.notes}{' '}
                                            <span className="text-muted-foreground">
                                                {t.optional}
                                            </span>
                                        </Label>
                                        <Textarea
                                            id="description"
                                            disabled={!appointment.can.update}
                                            value={form.data.description}
                                            onChange={(event) =>
                                                form.setData(
                                                    'description',
                                                    event.target.value,
                                                )
                                            }
                                        />
                                        <InputError
                                            message={form.errors.description}
                                        />
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="address">
                                            {t.address}{' '}
                                            <span className="text-muted-foreground">
                                                {t.optional}
                                            </span>
                                        </Label>
                                        <Input
                                            id="address"
                                            disabled={!appointment.can.update}
                                            value={form.data.address}
                                            onChange={(event) =>
                                                form.setData(
                                                    'address',
                                                    event.target.value,
                                                )
                                            }
                                            placeholder={t.whereJobTakesPlace}
                                        />
                                        <InputError
                                            message={form.errors.address}
                                        />
                                    </div>

                                    <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                                        <div>
                                            <dt className="text-muted-foreground">
                                                {t.scheduledStart}
                                            </dt>
                                            <dd>
                                                {formatOrgDateTime(
                                                    appointment.scheduled_start_at,
                                                    timezone,
                                                )}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-muted-foreground">
                                                {t.scheduledEnd}
                                            </dt>
                                            <dd>
                                                {formatOrgDateTime(
                                                    appointment.scheduled_end_at,
                                                    timezone,
                                                )}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-muted-foreground">
                                                {t.actualStart}
                                            </dt>
                                            <dd>
                                                {appointment.started_at
                                                    ? formatOrgDateTime(
                                                          appointment.started_at,
                                                          timezone,
                                                      )
                                                    : '—'}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-muted-foreground">
                                                {t.actualEnd}
                                            </dt>
                                            <dd>
                                                {appointment.completed_at
                                                    ? formatOrgDateTime(
                                                          appointment.completed_at,
                                                          timezone,
                                                      )
                                                    : '—'}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-muted-foreground">
                                                {appointment.status ===
                                                'in_progress'
                                                    ? t.elapsedTime
                                                    : t.actualDuration}
                                            </dt>
                                            <dd>
                                                {appointment.status ===
                                                    'in_progress' &&
                                                appointment.started_at ? (
                                                    <LiveChronometer
                                                        startedAt={
                                                            appointment.started_at
                                                        }
                                                    />
                                                ) : appointment.actual_duration_minutes !==
                                                  null ? (
                                                    `${appointment.actual_duration_minutes} min`
                                                ) : (
                                                    '—'
                                                )}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-muted-foreground">
                                                {t.price}
                                            </dt>
                                            <dd>
                                                {formatMoney(
                                                    appointment.unit_price,
                                                    appointment.currency,
                                                )}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-muted-foreground">
                                                {t.taxRate}
                                            </dt>
                                            <dd>
                                                {Number(appointment.tax_rate)} %
                                            </dd>
                                        </div>
                                    </dl>
                                </CardContent>
                            </Card>

                            {appointment.can.update && (
                                <div className="flex items-center gap-4">
                                    <Button
                                        type="submit"
                                        disabled={form.processing}
                                    >
                                        {form.processing && <Spinner />}
                                        {t.save}
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        type="button"
                                        asChild
                                    >
                                        <Link href={index()}>{t.cancel}</Link>
                                    </Button>
                                </div>
                            )}
                        </form>

                        <Card>
                            <CardHeader>
                                <CardTitle>{t.assignedTeamMembers}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <AppointmentAssignments
                                    appointment={appointment}
                                    members={members}
                                />
                            </CardContent>
                        </Card>

                        <PriceAdjustmentCard appointment={appointment} />

                        <Card ref={photosCardRef} className="scroll-mt-6">
                            <CardHeader>
                                <CardTitle>{t.photos}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <AppointmentPhotos
                                    appointmentId={appointment.id}
                                    photos={appointment.photos ?? []}
                                    canUpload={appointment.can.managePhotos}
                                    canStart={appointment.can.start}
                                    canComplete={appointment.can.complete}
                                />
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between gap-3">
                                <CardTitle>{t.jobReports}</CardTitle>
                                {appointment.can.submitReport && (
                                    <Button size="sm" asChild>
                                        <Link
                                            href={createReport(appointment.id)}
                                        >
                                            {t.submitAReport}
                                        </Link>
                                    </Button>
                                )}
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {(appointment.reports ?? []).length === 0 && (
                                    <p className="text-sm text-muted-foreground">
                                        {appointment.status === 'completed'
                                            ? t.noReportYet
                                            : t.reportOnlyAfterCompleted}
                                    </p>
                                )}

                                {(appointment.reports ?? []).map((report) => (
                                    <div
                                        key={report.id}
                                        className="space-y-2 rounded-md border p-3"
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <div className="text-sm font-medium">
                                                {report.corrects_report_id
                                                    ? t.correction
                                                    : t.initialReport}
                                                {report.checklist
                                                    ? ` — ${report.checklist.name}`
                                                    : ''}
                                            </div>
                                            {appointment.can.submitReport && (
                                                <Link
                                                    href={createReport(
                                                        appointment.id,
                                                        {
                                                            query: {
                                                                corrects:
                                                                    report.id,
                                                            },
                                                        },
                                                    )}
                                                    className="text-sm text-muted-foreground underline"
                                                >
                                                    {t.correct}
                                                </Link>
                                            )}
                                        </div>
                                        <div className="text-sm text-muted-foreground">
                                            {formatOrgDateTime(
                                                report.submitted_at,
                                                timezone,
                                            )}
                                            {report.submitted_by
                                                ? ` — ${report.submitted_by.name}`
                                                : ''}
                                        </div>

                                        {report.checklist_snapshot &&
                                            report.checklist_snapshot.length >
                                                0 && (
                                                <ul className="space-y-1 text-sm">
                                                    {report.checklist_snapshot
                                                        .slice()
                                                        .sort(
                                                            (a, b) =>
                                                                a.position -
                                                                b.position,
                                                        )
                                                        .map((item) => {
                                                            const answer =
                                                                report.checklist_answers?.find(
                                                                    (
                                                                        candidate,
                                                                    ) =>
                                                                        candidate.checklist_item_id ===
                                                                        item.id,
                                                                );

                                                            return (
                                                                <li
                                                                    key={
                                                                        item.id
                                                                    }
                                                                    className="flex items-start gap-2"
                                                                >
                                                                    <span
                                                                        className={
                                                                            answer?.checked
                                                                                ? 'text-success'
                                                                                : 'text-destructive'
                                                                        }
                                                                    >
                                                                        {answer?.checked
                                                                            ? '✓'
                                                                            : '✗'}
                                                                    </span>
                                                                    <span>
                                                                        {
                                                                            item.label
                                                                        }
                                                                        {answer?.comment && (
                                                                            <span className="block text-muted-foreground">
                                                                                {
                                                                                    answer.comment
                                                                                }
                                                                            </span>
                                                                        )}
                                                                    </span>
                                                                </li>
                                                            );
                                                        })}
                                                </ul>
                                            )}

                                        {report.notes && (
                                            <p className="text-sm text-muted-foreground">
                                                {report.notes}
                                            </p>
                                        )}

                                        {report.photos.length > 0 && (
                                            <p className="text-sm text-muted-foreground">
                                                {report.photos.length}{' '}
                                                {t.photosAttached}
                                            </p>
                                        )}
                                    </div>
                                ))}
                            </CardContent>
                        </Card>

                        <ClientMessagesCard appointment={appointment} />

                        <InternalMessagesCard appointment={appointment} />
                    </div>

                    <Card>
                        <CardHeader>
                            <CardTitle>{t.history}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {(appointment.status_history ?? []).length ===
                                0 && (
                                <p className="text-sm text-muted-foreground">
                                    {t.noChangesRecorded}
                                </p>
                            )}
                            <ol className="space-y-4">
                                {(appointment.status_history ?? []).map(
                                    (entry) => (
                                        <li key={entry.id} className="text-sm">
                                            <div className="font-medium">
                                                {entry.old_status
                                                    ? `${appointmentStatusLabels[entry.old_status]} → `
                                                    : ''}
                                                {
                                                    appointmentStatusLabels[
                                                        entry.new_status
                                                    ]
                                                }
                                            </div>
                                            <div className="text-muted-foreground">
                                                {formatOrgDateTime(
                                                    entry.created_at,
                                                    timezone,
                                                )}
                                                {entry.changed_by
                                                    ? ` — ${entry.changed_by.name}`
                                                    : ''}
                                            </div>
                                            {entry.comment && (
                                                <div className="mt-1 text-muted-foreground">
                                                    {entry.comment}
                                                </div>
                                            )}
                                        </li>
                                    ),
                                )}
                            </ol>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}

AppointmentsEdit.layout = {
    breadcrumbs: [
        { title: 'Jobs', href: index() },
        { title: 'Edit', href: '#' },
    ],
};
