import { Head, router, usePoll } from '@inertiajs/react';
import {
    CheckCircle2,
    MapPin,
    MessageCircle,
    Navigation,
    XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { AppointmentStatusBadge } from '@/components/appointments/appointment-status-badge';
import { LiveChronometer } from '@/components/appointments/live-chronometer';
import {
    PaymentDetailsNote,
    type PaymentDetails,
} from '@/components/payment-details-note';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { useOrganizationTimezone } from '@/hooks/use-organization-timezone';
import { formatJobCardDateTime } from '@/lib/datetime';
import appointmentRoutes, {
    confirm,
    requestCancellation,
    requestReschedule,
} from '@/routes/client/appointments';
import type { AppointmentStatusValue } from '@/types';

type TimelineEntry = {
    id: number;
    old_status: string | null;
    new_status: string;
    created_at: string;
};

type Photo = {
    id: number;
    photo_type: 'before' | 'after' | null;
    created_at: string;
};

type Message = {
    id: number;
    author_type: string;
    author_name: string;
    body: string;
    created_at: string;
};

type Props = {
    appointment: {
        id: number;
        title: string;
        service_name: string | null;
        scheduled_start_at: string;
        status: AppointmentStatusValue;
        status_label: string;
        assigned_member: string | null;
        description: string | null;
        address: string | null;
        cancellation_reason: string | null;
        status_history: TimelineEntry[];
        photos: Photo[];
        messages: Message[];
        started_at: string | null;
        actual_duration_minutes: number | null;
        payment_collection_method: 'cash_to_employee' | 'pay_directly' | null;
        can: {
            confirm: boolean;
            requestReschedule: boolean;
            requestCancellation: boolean;
        };
    };
    paymentDetails: PaymentDetails;
};

const TIMELINE_STEPS: { status: string; label: string }[] = [
    { status: 'scheduled', label: 'Scheduled' },
    { status: 'confirmed', label: 'Confirmed' },
    { status: 'in_progress', label: 'In progress' },
    { status: 'completed', label: 'Completed' },
];

/**
 * The client's mental model stays the simple 4-step timeline above — `awaiting_validation`
 * (Lot 1, 2026-12-25) is an internal admin-review state between the employee finishing and the
 * owner/manager signing off, never surfaced to the client as a distinct step or status label:
 * it displays identically to `in_progress` until validated, at which point it jumps straight to
 * `completed` (and only then does the client get notified).
 */
function clientDisplayStatus(
    status: AppointmentStatusValue,
): AppointmentStatusValue {
    return status === 'awaiting_validation' ? 'in_progress' : status;
}

export default function ClientAppointmentShow({
    appointment,
    paymentDetails,
}: Props) {
    const timezone = useOrganizationTimezone();
    const [rescheduling, setRescheduling] = useState(false);
    const [cancelling, setCancelling] = useState(false);
    const [messaging, setMessaging] = useState(false);
    const [reason, setReason] = useState('');
    const [messageBody, setMessageBody] = useState('');
    const [processing, setProcessing] = useState(false);

    // Correctif de précision (2026-12-25) : une réponse de l'équipe ou un changement de statut
    // doivent apparaître ici sans rechargement manuel.
    usePoll(15000, { only: ['appointment'] });

    const displayStatus = clientDisplayStatus(appointment.status);
    const currentStepIndex = TIMELINE_STEPS.findIndex(
        (step) => step.status === displayStatus,
    );
    const isCancelledOrNoShow =
        appointment.status === 'cancelled' || appointment.status === 'no_show';

    function submitConfirm() {
        setProcessing(true);
        router.post(
            confirm(appointment.id).url,
            {},
            { preserveScroll: true, onFinish: () => setProcessing(false) },
        );
    }

    function submitReschedule() {
        setProcessing(true);
        router.post(
            requestReschedule(appointment.id).url,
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
        setProcessing(true);
        router.post(
            requestCancellation(appointment.id).url,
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
        if (messageBody.trim() === '') {
            return;
        }

        setProcessing(true);
        router.post(
            appointmentRoutes.messages.store(appointment.id).url,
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
            <Head title={appointment.service_name ?? appointment.title} />

            <div className="space-y-6">
                <div>
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                                {appointment.service_name ?? appointment.title}
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                {formatJobCardDateTime(
                                    appointment.scheduled_start_at,
                                    timezone,
                                )}
                            </p>
                        </div>
                        <AppointmentStatusBadge status={displayStatus} />
                    </div>
                </div>

                {!isCancelledOrNoShow && currentStepIndex >= 0 && (
                    <Card className="rounded-2xl border-border shadow-sm">
                        <CardContent className="p-5">
                            <div className="flex items-center">
                                {TIMELINE_STEPS.map((step, index) => (
                                    <div
                                        key={step.status}
                                        className="flex flex-1 items-center last:flex-none"
                                    >
                                        <div className="flex flex-col items-center gap-1.5">
                                            <div
                                                className={
                                                    index <= currentStepIndex
                                                        ? 'flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground'
                                                        : 'flex size-7 items-center justify-center rounded-full bg-muted text-muted-foreground'
                                                }
                                            >
                                                {index < currentStepIndex ? (
                                                    <CheckCircle2 className="size-4" />
                                                ) : (
                                                    <span className="text-xs font-medium">
                                                        {index + 1}
                                                    </span>
                                                )}
                                            </div>
                                            <span className="max-w-16 text-center text-[11px] text-muted-foreground">
                                                {step.label}
                                            </span>
                                        </div>
                                        {index < TIMELINE_STEPS.length - 1 && (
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
                        </CardContent>
                    </Card>
                )}

                {isCancelledOrNoShow && appointment.cancellation_reason && (
                    <Card className="rounded-2xl border-border shadow-sm">
                        <CardContent className="p-4 text-sm text-muted-foreground">
                            Cancellation reason:{' '}
                            {appointment.cancellation_reason}
                        </CardContent>
                    </Card>
                )}

                {appointment.status === 'in_progress' &&
                    appointment.started_at && (
                        <Card className="rounded-2xl border-border shadow-sm">
                            <CardContent className="flex items-center justify-between p-4">
                                <span className="text-sm text-muted-foreground">
                                    Work in progress — elapsed time
                                </span>
                                <LiveChronometer
                                    startedAt={appointment.started_at}
                                />
                            </CardContent>
                        </Card>
                    )}

                {appointment.actual_duration_minutes !== null && (
                    <Card className="rounded-2xl border-border shadow-sm">
                        <CardContent className="flex items-center justify-between p-4">
                            <span className="text-sm text-muted-foreground">
                                Actual duration
                            </span>
                            <span className="font-semibold text-foreground">
                                {appointment.actual_duration_minutes} min
                            </span>
                        </CardContent>
                    </Card>
                )}

                <Card className="rounded-2xl border-border shadow-sm">
                    <CardContent className="space-y-3 p-5">
                        {appointment.assigned_member && (
                            <div className="flex items-center gap-3">
                                <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-medium text-primary">
                                    {appointment.assigned_member
                                        .charAt(0)
                                        .toUpperCase()}
                                </div>
                                <div>
                                    <p className="text-sm font-medium">
                                        {appointment.assigned_member}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        Assigned to your job
                                    </p>
                                </div>
                            </div>
                        )}

                        {appointment.address && (
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex items-start gap-2 text-sm">
                                    <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                                    {appointment.address}
                                </div>
                                <Button variant="outline" size="sm" asChild>
                                    <a
                                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(appointment.address)}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        <Navigation />
                                        Directions
                                    </a>
                                </Button>
                            </div>
                        )}

                        {appointment.description && (
                            <div>
                                <p className="text-xs font-medium text-muted-foreground">
                                    Notes
                                </p>
                                <p className="text-sm">
                                    {appointment.description}
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {!isCancelledOrNoShow &&
                    appointment.payment_collection_method ===
                        'pay_directly' && (
                        <PaymentDetailsNote details={paymentDetails} />
                    )}

                {appointment.photos.length > 0 && (
                    <Card className="rounded-2xl border-border shadow-sm">
                        <CardHeader>
                            <CardTitle className="text-base">Photos</CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-3 gap-2">
                            {appointment.photos.map((photo) => (
                                <a
                                    key={photo.id}
                                    href={
                                        appointmentRoutes.photos.show({
                                            appointment: appointment.id,
                                            photo: photo.id,
                                        }).url
                                    }
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="group relative block aspect-square overflow-hidden rounded-lg border"
                                >
                                    <img
                                        src={
                                            appointmentRoutes.photos.show({
                                                appointment: appointment.id,
                                                photo: photo.id,
                                            }).url
                                        }
                                        alt={photo.photo_type ?? 'Job photo'}
                                        className="size-full object-cover transition-transform group-hover:scale-105"
                                    />
                                    <span className="absolute right-1 bottom-1 left-1 flex items-center justify-between gap-1 rounded bg-black/60 px-1.5 py-0.5 text-[10px] text-white">
                                        {photo.photo_type && (
                                            <span className="capitalize">
                                                {photo.photo_type}
                                            </span>
                                        )}
                                        <span className="ml-auto">
                                            {formatJobCardDateTime(
                                                photo.created_at,
                                                timezone,
                                            )}
                                        </span>
                                    </span>
                                </a>
                            ))}
                        </CardContent>
                    </Card>
                )}

                <Card className="rounded-2xl border-border shadow-sm">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-base">Messages</CardTitle>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setMessaging(true)}
                        >
                            <MessageCircle />
                            Message the team
                        </Button>
                    </CardHeader>
                    {appointment.messages.length > 0 && (
                        <CardContent className="space-y-3">
                            {appointment.messages.map((message) => (
                                <div
                                    key={message.id}
                                    className="rounded-lg border p-3 text-sm"
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="font-medium">
                                            {message.author_name}
                                        </span>
                                        <span className="text-xs text-muted-foreground">
                                            {formatJobCardDateTime(
                                                message.created_at,
                                                timezone,
                                            )}
                                        </span>
                                    </div>
                                    <p className="mt-1 text-muted-foreground">
                                        {message.body}
                                    </p>
                                </div>
                            ))}
                        </CardContent>
                    )}
                </Card>

                <Card className="rounded-2xl border-border shadow-sm">
                    <CardHeader>
                        <CardTitle className="text-base">History</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {appointment.status_history.length === 0 ? (
                            <p className="text-sm text-muted-foreground">
                                No changes recorded.
                            </p>
                        ) : (
                            <ol className="space-y-2 text-sm">
                                {appointment.status_history.map((entry) => (
                                    <li
                                        key={entry.id}
                                        className="text-muted-foreground"
                                    >
                                        <span className="font-medium text-foreground">
                                            {entry.new_status.replace('_', ' ')}
                                        </span>{' '}
                                        —{' '}
                                        {formatJobCardDateTime(
                                            entry.created_at,
                                            timezone,
                                        )}
                                    </li>
                                ))}
                            </ol>
                        )}
                    </CardContent>
                </Card>

                {(appointment.can.confirm ||
                    appointment.can.requestReschedule ||
                    appointment.can.requestCancellation) && (
                    <div className="flex flex-wrap gap-2 pb-4">
                        {appointment.can.confirm && (
                            <Button
                                onClick={submitConfirm}
                                disabled={processing}
                            >
                                {processing && <Spinner />}
                                <CheckCircle2 />
                                Confirm
                            </Button>
                        )}
                        {appointment.can.requestReschedule && (
                            <Button
                                variant="outline"
                                onClick={() => setRescheduling(true)}
                            >
                                Request reschedule
                            </Button>
                        )}
                        {appointment.can.requestCancellation && (
                            <Button
                                variant="outline"
                                onClick={() => setCancelling(true)}
                            >
                                <XCircle />
                                Request cancellation
                            </Button>
                        )}
                    </div>
                )}
            </div>

            <Dialog open={rescheduling} onOpenChange={setRescheduling}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Request a reschedule</DialogTitle>
                        <DialogDescription>
                            We'll let the team know right away. They'll get back
                            to you to confirm a new time.
                        </DialogDescription>
                    </DialogHeader>
                    <Textarea
                        value={reason}
                        onChange={(event) => setReason(event.target.value)}
                        placeholder="Preferred new date/time, or anything else we should know (optional)"
                    />
                    <DialogFooter className="gap-2">
                        <DialogClose asChild>
                            <Button variant="secondary" type="button">
                                Back
                            </Button>
                        </DialogClose>
                        <Button
                            disabled={processing}
                            onClick={submitReschedule}
                        >
                            {processing && <Spinner />}
                            Send request
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={cancelling} onOpenChange={setCancelling}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Request a cancellation</DialogTitle>
                        <DialogDescription>
                            We'll let the team know right away and they'll
                            confirm the cancellation with you.
                        </DialogDescription>
                    </DialogHeader>
                    <Textarea
                        value={reason}
                        onChange={(event) => setReason(event.target.value)}
                        placeholder="Reason (optional)"
                    />
                    <DialogFooter className="gap-2">
                        <DialogClose asChild>
                            <Button variant="secondary" type="button">
                                Back
                            </Button>
                        </DialogClose>
                        <Button
                            variant="destructive"
                            disabled={processing}
                            onClick={submitCancellation}
                        >
                            {processing && <Spinner />}
                            Send request
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={messaging} onOpenChange={setMessaging}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Message the team</DialogTitle>
                        <DialogDescription>
                            They'll be notified right away.
                        </DialogDescription>
                    </DialogHeader>
                    <Textarea
                        value={messageBody}
                        onChange={(event) => setMessageBody(event.target.value)}
                        placeholder="Type your message..."
                        autoFocus
                    />
                    <DialogFooter className="gap-2">
                        <DialogClose asChild>
                            <Button variant="secondary" type="button">
                                Back
                            </Button>
                        </DialogClose>
                        <Button
                            disabled={processing || messageBody.trim() === ''}
                            onClick={submitMessage}
                        >
                            {processing && <Spinner />}
                            Send
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
