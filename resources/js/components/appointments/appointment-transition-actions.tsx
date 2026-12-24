import { router } from '@inertiajs/react';
import { Ban, CalendarClock, CheckCircle2, PlayCircle, UserX } from 'lucide-react';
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
import type { Appointment } from '@/types';

type SimpleKey = 'confirm' | 'noShow';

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
        label: 'Confirmer',
        confirmTitle: 'Confirmer cette mission ?',
        icon: CheckCircle2,
        action: (id) => AppointmentController.confirm.url(id),
        confirmDescription: 'Le client et le membre de l’équipe sont informés que la mission est confirmée.',
    },
    noShow: {
        label: 'Absence client',
        confirmTitle: 'Marquer cette mission comme une absence client ?',
        icon: UserX,
        action: (id) => AppointmentController.noShow.url(id),
        confirmDescription: 'Le client ne s’est pas présenté. Ce statut est définitif.',
    },
};

export function AppointmentTransitionActions({ appointment }: { appointment: Appointment }) {
    const [pendingSimple, setPendingSimple] = useState<SimpleKey | null>(null);
    const [completing, setCompleting] = useState(false);
    const [cancelling, setCancelling] = useState(false);
    const [rescheduling, setRescheduling] = useState(false);
    const [notes, setNotes] = useState('');
    const [cancelReason, setCancelReason] = useState('');
    const [rescheduleDate, setRescheduleDate] = useState(appointment.scheduled_start_at.slice(0, 16));
    const [rescheduleReason, setRescheduleReason] = useState('');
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

    const simpleKeys: SimpleKey[] = (['confirm', 'noShow'] as SimpleKey[]).filter(
        (key) => appointment.can[key],
    );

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
                    Démarrer
                </Button>
            )}

            {appointment.can.complete && (
                <Button type="button" variant="outline" size="sm" onClick={() => setCompleting(true)}>
                    <CheckCircle2 />
                    Terminer
                </Button>
            )}

            {appointment.can.reschedule && (
                <Button type="button" variant="outline" size="sm" onClick={() => setRescheduling(true)}>
                    <CalendarClock />
                    Replanifier
                </Button>
            )}

            {appointment.can.cancel && (
                <Button type="button" variant="outline" size="sm" onClick={() => setCancelling(true)}>
                    <Ban />
                    Annuler
                </Button>
            )}

            <Dialog open={pendingSimple !== null} onOpenChange={(open) => !open && setPendingSimple(null)}>
                <DialogContent>
                    {pendingSimple && (
                        <>
                            <DialogHeader>
                                <DialogTitle>{SIMPLE_CONFIG[pendingSimple].confirmTitle}</DialogTitle>
                                <DialogDescription>
                                    {SIMPLE_CONFIG[pendingSimple].confirmDescription}
                                </DialogDescription>
                            </DialogHeader>
                            <DialogFooter className="gap-2">
                                <DialogClose asChild>
                                    <Button variant="secondary" type="button">
                                        Retour
                                    </Button>
                                </DialogClose>
                                <Button disabled={processing} onClick={confirmSimple}>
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
                        <DialogTitle>Terminer cette mission ?</DialogTitle>
                        <DialogDescription>Ce statut est définitif.</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-2">
                        <Label htmlFor="complete_notes">
                            Notes{' '}
                            <span className="text-muted-foreground">(facultatif)</span>
                        </Label>
                        <Textarea id="complete_notes" value={notes} onChange={(event) => setNotes(event.target.value)} />
                    </div>
                    <DialogFooter className="gap-2">
                        <DialogClose asChild>
                            <Button variant="secondary" type="button">
                                Retour
                            </Button>
                        </DialogClose>
                        <Button disabled={processing} onClick={submitComplete}>
                            {processing && <Spinner />}
                            Terminer
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={cancelling} onOpenChange={setCancelling}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Annuler cette mission ?</DialogTitle>
                        <DialogDescription>Ce statut est définitif.</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-2">
                        <Label htmlFor="cancel_reason">
                            Motif <span className="text-muted-foreground">(facultatif)</span>
                        </Label>
                        <Textarea
                            id="cancel_reason"
                            value={cancelReason}
                            onChange={(event) => setCancelReason(event.target.value)}
                        />
                    </div>
                    <DialogFooter className="gap-2">
                        <DialogClose asChild>
                            <Button variant="secondary" type="button">
                                Retour
                            </Button>
                        </DialogClose>
                        <Button variant="destructive" disabled={processing} onClick={submitCancel}>
                            {processing && <Spinner />}
                            Annuler la mission
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={rescheduling} onOpenChange={setRescheduling}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Replanifier la mission</DialogTitle>
                        <DialogDescription>
                            La mission actuelle sera annulée et remplacée par une nouvelle, avec les mêmes
                            affectations.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div className="grid gap-2">
                            <Label htmlFor="reschedule_date">Nouvelle date et heure</Label>
                            <Input
                                id="reschedule_date"
                                type="datetime-local"
                                value={rescheduleDate}
                                onChange={(event) => setRescheduleDate(event.target.value)}
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="reschedule_reason">
                                Motif <span className="text-muted-foreground">(facultatif)</span>
                            </Label>
                            <Textarea
                                id="reschedule_reason"
                                value={rescheduleReason}
                                onChange={(event) => setRescheduleReason(event.target.value)}
                            />
                        </div>
                    </div>
                    <DialogFooter className="gap-2">
                        <DialogClose asChild>
                            <Button variant="secondary" type="button">
                                Retour
                            </Button>
                        </DialogClose>
                        <Button disabled={processing} onClick={submitReschedule}>
                            {processing && <Spinner />}
                            Replanifier
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
