import { router } from '@inertiajs/react';
import {
    Ban,
    CalendarClock,
    CheckCircle2,
    PlayCircle,
    UserX,
} from 'lucide-react';
import { useState } from 'react';
import AppointmentController from '@/actions/App/Http/Controllers/AppointmentController';
import { Button } from '@/components/ui/button';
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
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { useAppLanguage } from '@/lib/app-i18n';
import type { Appointment } from '@/types';

type SimpleKey = 'confirm' | 'noShow';

export function AppointmentTransitionActions({
    appointment,
}: {
    appointment: Appointment;
}) {
    const { strings } = useAppLanguage();
    const t = strings.transitionActions;
    const SIMPLE_CONFIG: Record<
        SimpleKey,
        {
            label: string;
            confirmTitle: string;
            icon: typeof PlayCircle;
            action: (id: number) => string;
            confirmDescription: string;
        }
    > = {
        confirm: {
            label: t.confirm,
            confirmTitle: t.confirmTitle,
            icon: CheckCircle2,
            action: (id) => AppointmentController.confirm.url(id),
            confirmDescription: t.confirmDescription,
        },
        noShow: {
            label: t.noShow,
            confirmTitle: t.noShowTitle,
            icon: UserX,
            action: (id) => AppointmentController.noShow.url(id),
            confirmDescription: t.noShowDescription,
        },
    };
    const [pendingSimple, setPendingSimple] = useState<SimpleKey | null>(null);
    const [completing, setCompleting] = useState(false);
    const [cancelling, setCancelling] = useState(false);
    const [rescheduling, setRescheduling] = useState(false);
    const [validating, setValidating] = useState(false);
    const [correcting, setCorrecting] = useState(false);
    const [notes, setNotes] = useState('');
    const [cancelReason, setCancelReason] = useState('');
    const [rescheduleDate, setRescheduleDate] = useState(
        appointment.scheduled_start_at.slice(0, 16),
    );
    const [rescheduleReason, setRescheduleReason] = useState('');
    const [correctionReason, setCorrectionReason] = useState('');
    const [processing, setProcessing] = useState(false);
    const [starting, setStarting] = useState(false);

    // Démarrer une mission doit être immédiat, sans confirmation supplémentaire (retour terrain
    // d'Abiola) : contrairement aux autres transitions, pas de `Dialog` intermédiaire ici.
    function startAppointment() {
        setStarting(true);

        router.post(
            AppointmentController.start.url(appointment.id),
            {},
            {
                preserveScroll: true,
                onFinish: () => setStarting(false),
            },
        );
    }

    function confirmSimple() {
        if (!pendingSimple) {
            return;
        }

        setProcessing(true);

        router.post(
            SIMPLE_CONFIG[pendingSimple].action(appointment.id),
            {},
            {
                preserveScroll: true,
                onFinish: () => {
                    setProcessing(false);
                    setPendingSimple(null);
                },
            },
        );
    }

    function submitComplete() {
        setProcessing(true);

        router.post(
            AppointmentController.complete.url(appointment.id),
            { notes },
            {
                preserveScroll: true,
                onFinish: () => {
                    setProcessing(false);
                    setCompleting(false);
                    setNotes('');
                },
            },
        );
    }

    function submitCancel() {
        setProcessing(true);

        router.post(
            AppointmentController.cancel.url(appointment.id),
            { reason: cancelReason },
            {
                preserveScroll: true,
                onFinish: () => {
                    setProcessing(false);
                    setCancelling(false);
                    setCancelReason('');
                },
            },
        );
    }

    function submitReschedule() {
        setProcessing(true);

        router.post(
            AppointmentController.reschedule.url(appointment.id),
            { scheduled_start_at: rescheduleDate, reason: rescheduleReason },
            {
                preserveScroll: true,
                onFinish: () => {
                    setProcessing(false);
                    setRescheduling(false);
                    setRescheduleReason('');
                },
            },
        );
    }

    function submitValidate() {
        setProcessing(true);

        router.post(
            AppointmentController.validateCompletion.url(appointment.id),
            {},
            {
                preserveScroll: true,
                onFinish: () => {
                    setProcessing(false);
                    setValidating(false);
                },
            },
        );
    }

    function submitCorrection() {
        setProcessing(true);

        router.post(
            AppointmentController.requestCorrection.url(appointment.id),
            { reason: correctionReason },
            {
                preserveScroll: true,
                onFinish: () => {
                    setProcessing(false);
                    setCorrecting(false);
                    setCorrectionReason('');
                },
            },
        );
    }

    const simpleKeys: SimpleKey[] = (
        ['confirm', 'noShow'] as SimpleKey[]
    ).filter((key) => appointment.can[key]);

    return (
        <div className="flex flex-wrap items-center gap-2">
            {simpleKeys.map((key) => {
                const config = SIMPLE_CONFIG[key];
                const Icon = config.icon;

                return (
                    <Button
                        key={key}
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setPendingSimple(key)}
                        data-test={`appointment-${key}-${appointment.id}`}
                    >
                        <Icon />
                        {config.label}
                    </Button>
                );
            })}

            {appointment.can.start && (
                <Button
                    type="button"
                    size="sm"
                    disabled={starting}
                    onClick={startAppointment}
                    data-test={`appointment-start-${appointment.id}`}
                >
                    {starting ? <Spinner /> : <PlayCircle />}
                    {t.start}
                </Button>
            )}

            {appointment.can.complete && (
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setCompleting(true)}
                >
                    <CheckCircle2 />
                    {t.complete}
                </Button>
            )}

            {appointment.can.validate && (
                <Button
                    type="button"
                    size="sm"
                    onClick={() => setValidating(true)}
                    data-test={`appointment-validate-${appointment.id}`}
                >
                    <CheckCircle2 />
                    {t.validate}
                </Button>
            )}

            {appointment.can.requestCorrection && (
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setCorrecting(true)}
                    data-test={`appointment-request-correction-${appointment.id}`}
                >
                    {t.sendBackForCorrection}
                </Button>
            )}

            {appointment.can.reschedule && (
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setRescheduling(true)}
                >
                    <CalendarClock />
                    {t.reschedule}
                </Button>
            )}

            {appointment.can.cancel && (
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setCancelling(true)}
                >
                    <Ban />
                    {t.cancel}
                </Button>
            )}

            <Dialog
                open={pendingSimple !== null}
                onOpenChange={(open) => !open && setPendingSimple(null)}
            >
                <DialogContent>
                    {pendingSimple && (
                        <>
                            <DialogHeader>
                                <DialogTitle>
                                    {SIMPLE_CONFIG[pendingSimple].confirmTitle}
                                </DialogTitle>
                                <DialogDescription>
                                    {
                                        SIMPLE_CONFIG[pendingSimple]
                                            .confirmDescription
                                    }
                                </DialogDescription>
                            </DialogHeader>
                            <DialogFooter className="gap-2">
                                <DialogClose asChild>
                                    <Button variant="secondary" type="button">
                                        {t.back}
                                    </Button>
                                </DialogClose>
                                <Button
                                    disabled={processing}
                                    onClick={confirmSimple}
                                >
                                    {processing && <Spinner />}
                                    {SIMPLE_CONFIG[pendingSimple].label}
                                </Button>
                            </DialogFooter>
                        </>
                    )}
                </DialogContent>
            </Dialog>

            <Dialog open={completing} onOpenChange={setCompleting}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{t.completeTitle}</DialogTitle>
                        <DialogDescription>
                            {t.completeDescription}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-2">
                        <Label htmlFor="complete_notes">
                            {t.notes}{' '}
                            <span className="text-muted-foreground">
                                {t.optional}
                            </span>
                        </Label>
                        <Textarea
                            id="complete_notes"
                            value={notes}
                            onChange={(event) => setNotes(event.target.value)}
                        />
                    </div>
                    <DialogFooter className="gap-2">
                        <DialogClose asChild>
                            <Button variant="secondary" type="button">
                                {t.back}
                            </Button>
                        </DialogClose>
                        <Button disabled={processing} onClick={submitComplete}>
                            {processing && <Spinner />}
                            {t.complete}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={cancelling} onOpenChange={setCancelling}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{t.cancelTitle}</DialogTitle>
                        <DialogDescription>
                            {t.cancelDescription}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-2">
                        <Label htmlFor="cancel_reason">
                            {t.reason}{' '}
                            <span className="text-muted-foreground">
                                {t.optional}
                            </span>
                        </Label>
                        <Textarea
                            id="cancel_reason"
                            value={cancelReason}
                            onChange={(event) =>
                                setCancelReason(event.target.value)
                            }
                        />
                    </div>
                    <DialogFooter className="gap-2">
                        <DialogClose asChild>
                            <Button variant="secondary" type="button">
                                {t.back}
                            </Button>
                        </DialogClose>
                        <Button
                            variant="destructive"
                            disabled={processing}
                            onClick={submitCancel}
                        >
                            {processing && <Spinner />}
                            {t.cancelJob}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={rescheduling} onOpenChange={setRescheduling}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{t.rescheduleTitle}</DialogTitle>
                        <DialogDescription>
                            {t.rescheduleDescription}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div className="grid gap-2">
                            <Label htmlFor="reschedule_date">
                                {t.newDateTime}
                            </Label>
                            <Input
                                id="reschedule_date"
                                type="datetime-local"
                                value={rescheduleDate}
                                onChange={(event) =>
                                    setRescheduleDate(event.target.value)
                                }
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="reschedule_reason">
                                {t.reason}{' '}
                                <span className="text-muted-foreground">
                                    {t.optional}
                                </span>
                            </Label>
                            <Textarea
                                id="reschedule_reason"
                                value={rescheduleReason}
                                onChange={(event) =>
                                    setRescheduleReason(event.target.value)
                                }
                            />
                        </div>
                    </div>
                    <DialogFooter className="gap-2">
                        <DialogClose asChild>
                            <Button variant="secondary" type="button">
                                {t.back}
                            </Button>
                        </DialogClose>
                        <Button
                            disabled={processing}
                            onClick={submitReschedule}
                        >
                            {processing && <Spinner />}
                            {t.reschedule}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={validating} onOpenChange={setValidating}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{t.validateTitle}</DialogTitle>
                        <DialogDescription>
                            {t.validateDescription}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2">
                        <DialogClose asChild>
                            <Button variant="secondary" type="button">
                                {t.back}
                            </Button>
                        </DialogClose>
                        <Button disabled={processing} onClick={submitValidate}>
                            {processing && <Spinner />}
                            {t.validate}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={correcting} onOpenChange={setCorrecting}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{t.correctionTitle}</DialogTitle>
                        <DialogDescription>
                            {t.correctionDescription}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-2">
                        <Label htmlFor="correction_reason">{t.reason}</Label>
                        <Textarea
                            id="correction_reason"
                            required
                            value={correctionReason}
                            onChange={(event) =>
                                setCorrectionReason(event.target.value)
                            }
                        />
                    </div>
                    <DialogFooter className="gap-2">
                        <DialogClose asChild>
                            <Button variant="secondary" type="button">
                                {t.back}
                            </Button>
                        </DialogClose>
                        <Button
                            variant="destructive"
                            disabled={
                                processing || correctionReason.trim() === ''
                            }
                            onClick={submitCorrection}
                        >
                            {processing && <Spinner />}
                            {t.sendBack}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
