import { Head, Link, useForm } from '@inertiajs/react';
import { useEffect } from 'react';
import AppointmentReportController from '@/actions/App/Http/Controllers/AppointmentReportController';
import { AppointmentPhotos } from '@/components/appointments/appointment-photos';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { useAppLanguage } from '@/lib/app-i18n';
import { edit as editAppointment } from '@/routes/appointments';
import type { AppointmentPhoto, ChecklistAnswer } from '@/types';

type ChecklistOption = {
    id: number;
    name: string;
    service_id: number | null;
    items: {
        id: number;
        checklist_id: number;
        label: string;
        position: number;
    }[];
};

type Props = {
    appointment: {
        id: number;
        title: string;
        service: { id: number; name: string } | null;
    };
    checklists: ChecklistOption[];
    photos: AppointmentPhoto[];
    correctedReport: {
        id: number;
        notes: string | null;
        checklist_id: number | null;
        checklist_snapshot:
            | { id: number; label: string; position: number }[]
            | null;
        checklist_answers: ChecklistAnswer[] | null;
    } | null;
};

export default function AppointmentReportsCreate({
    appointment,
    checklists,
    photos,
    correctedReport,
}: Props) {
    const { strings } = useAppLanguage();
    const t = strings.reportCreate;
    const form = useForm<{
        checklist_id: string;
        notes: string;
        checklist_answers: ChecklistAnswer[];
        corrects_report_id: number | null;
    }>({
        checklist_id: correctedReport?.checklist_id
            ? String(correctedReport.checklist_id)
            : '',
        notes: correctedReport?.notes ?? '',
        checklist_answers: correctedReport?.checklist_answers ?? [],
        corrects_report_id: correctedReport?.id ?? null,
    });

    const selectedChecklist = checklists.find(
        (checklist) => String(checklist.id) === form.data.checklist_id,
    );

    function selectChecklist(checklistId: string) {
        const checklist = checklists.find(
            (candidate) => String(candidate.id) === checklistId,
        );

        form.setData((data) => ({
            ...data,
            checklist_id: checklistId,
            checklist_answers: checklist
                ? checklist.items.map((item) => {
                      const previous = correctedReport?.checklist_answers?.find(
                          (answer) => answer.checklist_item_id === item.id,
                      );

                      return (
                          previous ?? {
                              checklist_item_id: item.id,
                              checked: true,
                              comment: null,
                          }
                      );
                  })
                : [],
        }));
    }

    // Pré-sélectionne la checklist du rapport corrigé une fois la liste chargée.
    useEffect(() => {
        if (
            correctedReport?.checklist_id &&
            form.data.checklist_answers.length === 0
        ) {
            selectChecklist(String(correctedReport.checklist_id));
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    function updateAnswer(itemId: number, patch: Partial<ChecklistAnswer>) {
        form.setData(
            'checklist_answers',
            form.data.checklist_answers.map((answer) =>
                answer.checklist_item_id === itemId
                    ? { ...answer, ...patch }
                    : answer,
            ),
        );
    }

    function submit() {
        form.post(AppointmentReportController.store.url(appointment.id), {
            preserveScroll: true,
        });
    }

    return (
        <>
            <Head
                title={
                    correctedReport
                        ? t.correctReportHeadTitle
                        : t.submitReportHeadTitle
                }
            />

            <div className="space-y-6">
                <Heading
                    title={
                        correctedReport
                            ? t.correctTheReport
                            : t.submitAJobReport
                    }
                    description={`${appointment.title}${appointment.service ? ` — ${appointment.service.name}` : ''}`}
                />

                {correctedReport && (
                    <p className="text-sm text-muted-foreground">
                        {t.correctionNotice}
                    </p>
                )}

                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        submit();
                    }}
                    className="max-w-2xl space-y-6"
                >
                    <Card>
                        <CardHeader>
                            <CardTitle>{t.checklist}</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-2">
                                <Label htmlFor="checklist_id">
                                    {t.checklist}{' '}
                                    <span className="text-muted-foreground">
                                        ({strings.transitionActions.optional})
                                    </span>
                                </Label>
                                <Select
                                    value={form.data.checklist_id}
                                    onValueChange={selectChecklist}
                                >
                                    <SelectTrigger id="checklist_id">
                                        <SelectValue
                                            placeholder={
                                                t.noChecklistPlaceholder
                                            }
                                        />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {checklists.map((checklist) => (
                                            <SelectItem
                                                key={checklist.id}
                                                value={String(checklist.id)}
                                            >
                                                {checklist.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError
                                    message={form.errors.checklist_id}
                                />
                            </div>

                            {selectedChecklist && (
                                <div className="space-y-3">
                                    {selectedChecklist.items.map((item) => {
                                        const answer =
                                            form.data.checklist_answers.find(
                                                (candidate) =>
                                                    candidate.checklist_item_id ===
                                                    item.id,
                                            );

                                        return (
                                            <div
                                                key={item.id}
                                                className="rounded-md border p-3"
                                            >
                                                <div className="flex items-center justify-between gap-3">
                                                    <span className="text-sm font-medium">
                                                        {item.label}
                                                    </span>
                                                    <label className="flex items-center gap-2 text-sm whitespace-nowrap">
                                                        <Checkbox
                                                            checked={
                                                                answer?.checked ??
                                                                true
                                                            }
                                                            onCheckedChange={(
                                                                checked,
                                                            ) =>
                                                                updateAnswer(
                                                                    item.id,
                                                                    {
                                                                        checked:
                                                                            checked ===
                                                                            true,
                                                                    },
                                                                )
                                                            }
                                                        />
                                                        {t.compliant}
                                                    </label>
                                                </div>
                                                <Textarea
                                                    className="mt-2"
                                                    placeholder={
                                                        t.commentOptional
                                                    }
                                                    value={
                                                        answer?.comment ?? ''
                                                    }
                                                    onChange={(event) =>
                                                        updateAnswer(item.id, {
                                                            comment:
                                                                event.target
                                                                    .value ||
                                                                null,
                                                        })
                                                    }
                                                />
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                            <InputError
                                message={form.errors.checklist_answers}
                            />
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>
                                {strings.transitionActions.notes}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Textarea
                                value={form.data.notes}
                                onChange={(event) =>
                                    form.setData('notes', event.target.value)
                                }
                                placeholder={t.notesPlaceholder}
                            />
                            <InputError message={form.errors.notes} />
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>
                                {strings.appointmentDetail.photos}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <p className="text-sm text-muted-foreground">
                                {t.photosAutoAttachedNotice}
                            </p>
                            <AppointmentPhotos
                                appointmentId={appointment.id}
                                photos={photos}
                                canUpload
                                canStart={false}
                                canComplete={false}
                            />
                        </CardContent>
                    </Card>

                    <div className="flex items-center gap-4">
                        <Button type="submit" disabled={form.processing}>
                            {form.processing && <Spinner />}
                            {correctedReport
                                ? t.submitCorrection
                                : t.submitReport}
                        </Button>
                        <Button variant="ghost" type="button" asChild>
                            <Link href={editAppointment(appointment.id)}>
                                {strings.common.cancel}
                            </Link>
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}

AppointmentReportsCreate.layout = {
    breadcrumbs: [
        { title: 'Jobs', href: '#' },
        { title: 'Report', href: '#' },
    ],
};
