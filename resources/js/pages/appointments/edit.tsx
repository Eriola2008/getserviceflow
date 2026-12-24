import { Head, Link, useForm } from '@inertiajs/react';
import AppointmentController from '@/actions/App/Http/Controllers/AppointmentController';
import { AppointmentAssignments } from '@/components/appointments/appointment-assignments';
import { AppointmentPhotos } from '@/components/appointments/appointment-photos';
import {
    AppointmentStatusBadge,
    APPOINTMENT_STATUS_LABELS,
} from '@/components/appointments/appointment-status-badge';
import { AppointmentTransitionActions } from '@/components/appointments/appointment-transition-actions';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { useOrganizationTimezone } from '@/hooks/use-organization-timezone';
import { formatOrgDateTime } from '@/lib/datetime';
import { formatMoney } from '@/lib/currency';
import { index } from '@/routes/appointments';
import { create as createReport } from '@/routes/appointments/reports';
import type { Appointment, AppointmentMemberOption } from '@/types';

type Props = {
    appointment: Appointment;
    members: AppointmentMemberOption[];
};


export default function AppointmentsEdit({ appointment, members }: Props) {
    const timezone = useOrganizationTimezone();
    const form = useForm<{ title: string; description: string }>({
        title: appointment.title,
        description: appointment.description ?? '',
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

                <AppointmentTransitionActions appointment={appointment} />

                {appointment.status === 'cancelled' &&
                    appointment.cancellation_reason && (
                        <p className="text-sm text-muted-foreground">
                            Motif d'annulation :{' '}
                            {appointment.cancellation_reason}
                        </p>
                    )}

                {appointment.rescheduled_to_appointment_id && (
                    <p className="text-sm text-muted-foreground">
                        Replanifiée vers{' '}
                        <Link
                            className="underline"
                            href={AppointmentController.edit.url(
                                appointment.rescheduled_to_appointment_id,
                            )}
                        >
                            une nouvelle mission
                        </Link>
                        .
                    </p>
                )}

                <div className="grid gap-6 lg:grid-cols-3">
                    <div className="space-y-6 lg:col-span-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>Client</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <dl className="grid gap-4 text-sm sm:grid-cols-2">
                                    <div>
                                        <dt className="text-muted-foreground">
                                            Nom
                                        </dt>
                                        <dd className="font-medium">
                                            {appointment.customer?.name ?? '—'}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-muted-foreground">
                                            Téléphone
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
                                            Adresse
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
                                        Informations générales
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="title">Titre</Label>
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
                                            Notes{' '}
                                            <span className="text-muted-foreground">
                                                (facultatif)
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

                                    <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                                        <div>
                                            <dt className="text-muted-foreground">
                                                Début planifié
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
                                                Fin planifiée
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
                                                Début réel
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
                                                Fin réelle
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
                                                Durée réelle
                                            </dt>
                                            <dd>
                                                {appointment.actual_duration_minutes !==
                                                null
                                                    ? `${appointment.actual_duration_minutes} min`
                                                    : '—'}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-muted-foreground">
                                                Prix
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
                                                Taux de taxe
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
                                        Enregistrer
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        type="button"
                                        asChild
                                    >
                                        <Link href={index()}>Annuler</Link>
                                    </Button>
                                </div>
                            )}
                        </form>

                        <Card>
                            <CardHeader>
                                <CardTitle>Membres affectés</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <AppointmentAssignments
                                    appointment={appointment}
                                    members={members}
                                />
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Photos</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <AppointmentPhotos
                                    appointmentId={appointment.id}
                                    photos={appointment.photos ?? []}
                                    canUpload={appointment.can.managePhotos}
                                />
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between gap-3">
                                <CardTitle>
                                    Rapports de mission
                                </CardTitle>
                                {appointment.can.submitReport && (
                                    <Button size="sm" asChild>
                                        <Link
                                            href={createReport(appointment.id)}
                                        >
                                            Soumettre un rapport
                                        </Link>
                                    </Button>
                                )}
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {(appointment.reports ?? []).length === 0 && (
                                    <p className="text-sm text-muted-foreground">
                                        {appointment.status === 'completed'
                                            ? 'Aucun rapport soumis pour le moment.'
                                            : 'Le rapport ne peut être soumis qu’une fois la mission terminée.'}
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
                                                    ? 'Correction'
                                                    : 'Rapport initial'}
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
                                                    Corriger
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
                                                {report.photos.length} photo(s)
                                                jointe(s)
                                            </p>
                                        )}
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </div>

                    <Card>
                        <CardHeader>
                            <CardTitle>Historique</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {(appointment.status_history ?? []).length ===
                                0 && (
                                <p className="text-sm text-muted-foreground">
                                    Aucun changement enregistré.
                                </p>
                            )}
                            <ol className="space-y-4">
                                {(appointment.status_history ?? []).map(
                                    (entry) => (
                                        <li key={entry.id} className="text-sm">
                                            <div className="font-medium">
                                                {entry.old_status
                                                    ? `${APPOINTMENT_STATUS_LABELS[entry.old_status]} → `
                                                    : ''}
                                                {
                                                    APPOINTMENT_STATUS_LABELS[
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
        { title: 'Missions', href: index() },
        { title: 'Modifier', href: '#' },
    ],
};
