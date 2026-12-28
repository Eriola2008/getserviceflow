import { Head, Link, router, usePoll } from '@inertiajs/react';
import {
    Calendar,
    Check,
    ChevronRight,
    Plus,
    User,
    Wrench,
    X,
} from 'lucide-react';
import { useState } from 'react';
import { AppointmentStatusBadge } from '@/components/appointments/appointment-status-badge';
import {
    PaymentDetailsNote,
    type PaymentDetails,
} from '@/components/payment-details-note';
import { PaymentProofOneTap } from '@/components/payment-proof-one-tap';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import { translateJourneyStep } from '@/data/app-translations';
import { useOrganizationTimezone } from '@/hooks/use-organization-timezone';
import { useAppLanguage } from '@/lib/app-i18n';
import { formatMoney } from '@/lib/currency';
import { formatJobCardDateTime } from '@/lib/datetime';
import {
    acceptOffer,
    create as createRequest,
    declineOffer,
} from '@/routes/client/appointment-requests';
import { show } from '@/routes/client/appointments';
import { store as storePaymentProof } from '@/routes/client/invoices/payment-proofs';
import type {
    AppointmentStatusValue,
    PaymentCollectionMethodValue,
    PaymentTimingValue,
} from '@/types';

type ClientAppointment = {
    id: number;
    title: string;
    service_name: string | null;
    scheduled_start_at: string;
    scheduled_end_at: string;
    status: AppointmentStatusValue;
    status_label: string;
    assigned_member: string | null;
};

type ClientAppointmentRequest = {
    id: number;
    title: string;
    status: 'pending' | 'awaiting_price_acceptance';
    proposed_price: string | null;
    final_price: string | null;
    offered_start_at: string | null;
    offered_member: string | null;
    payment_collection_method: PaymentCollectionMethodValue;
    payment_timing: PaymentTimingValue | null;
    invoice_id: number | null;
    invoice_status: string | null;
    journey_step: string | null;
    currency: string;
};

type Props = {
    appointments: ClientAppointment[];
    requests: ClientAppointmentRequest[];
    paymentDetails: PaymentDetails;
};

const PAST_STATUSES: AppointmentStatusValue[] = [
    'completed',
    'cancelled',
    'no_show',
];

export default function ClientAppointmentsIndex({
    appointments,
    requests,
    paymentDetails,
}: Props) {
    const timezone = useOrganizationTimezone();
    const { strings } = useAppLanguage();
    const t = strings.clientAppointments;
    const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');
    const [respondingId, setRespondingId] = useState<number | null>(null);

    // Correctif de précision (2026-12-25) : une offre de prix ou une nouvelle mission assignée
    // doivent apparaître ici sans rechargement manuel.
    usePoll(15000, { only: ['appointments', 'requests'] });

    const upcoming = appointments.filter(
        (a) => !PAST_STATUSES.includes(a.status),
    );
    const past = appointments.filter((a) => PAST_STATUSES.includes(a.status));
    const visible = tab === 'upcoming' ? upcoming : past;

    function respond(request: ClientAppointmentRequest, accept: boolean) {
        setRespondingId(request.id);
        const action = accept
            ? acceptOffer(request.id)
            : declineOffer(request.id);
        router.post(
            action.url,
            {},
            { preserveScroll: true, onFinish: () => setRespondingId(null) },
        );
    }

    return (
        <>
            <Head title={t.title} />

            <div className="space-y-6">
                <div className="flex items-center justify-between gap-4">
                    <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                        {t.title}
                    </h1>
                    <Button asChild>
                        <Link href={createRequest()}>
                            <Plus />
                            {t.request}
                        </Link>
                    </Button>
                </div>

                {requests.length > 0 && (
                    <div className="flex flex-col gap-3">
                        {requests.map((request) => (
                            <Card
                                key={request.id}
                                className="rounded-2xl border-border shadow-sm"
                            >
                                <CardContent className="flex flex-col gap-3 p-4">
                                    <div className="flex items-start justify-between gap-3">
                                        <p className="font-semibold text-foreground">
                                            {request.title}
                                        </p>
                                        <Badge
                                            variant={
                                                request.status === 'pending'
                                                    ? 'warning'
                                                    : 'info'
                                            }
                                        >
                                            {request.status === 'pending'
                                                ? t.waitingForResponse
                                                : t.priceOfferReceived}
                                        </Badge>
                                    </div>
                                    {request.journey_step && (
                                        <p className="text-xs text-muted-foreground">
                                            {translateJourneyStep(
                                                strings,
                                                request.journey_step,
                                            )}
                                        </p>
                                    )}

                                    {request.status === 'pending' && (
                                        <p className="text-sm text-muted-foreground">
                                            {t.willSendPrice}
                                        </p>
                                    )}

                                    {request.status ===
                                        'awaiting_price_acceptance' && (
                                        <>
                                            <div className="space-y-1 text-sm text-muted-foreground">
                                                <p>
                                                    {t.priceOffered}{' '}
                                                    <span className="font-semibold text-foreground">
                                                        {formatMoney(
                                                            request.final_price ??
                                                                '0',
                                                            request.currency,
                                                        )}
                                                    </span>
                                                </p>
                                                {request.offered_start_at && (
                                                    <p>
                                                        {t.when}{' '}
                                                        {formatJobCardDateTime(
                                                            request.offered_start_at,
                                                            timezone,
                                                        )}
                                                    </p>
                                                )}
                                                {request.offered_member && (
                                                    <p>
                                                        {t.teamMember}{' '}
                                                        {request.offered_member}
                                                    </p>
                                                )}
                                            </div>

                                            {request.payment_timing ===
                                                'before_work' &&
                                            request.invoice_id ? (
                                                <>
                                                    {request.invoice_status ===
                                                    'payment_pending_verification' ? (
                                                        <div className="rounded-lg bg-secondary/60 p-3 text-sm text-muted-foreground">
                                                            {
                                                                t.verifyingPaymentSchedule
                                                            }
                                                        </div>
                                                    ) : (
                                                        <>
                                                            <PaymentDetailsNote
                                                                details={
                                                                    paymentDetails
                                                                }
                                                                title={
                                                                    t.payNowTitle
                                                                }
                                                            />
                                                            {paymentDetails.hasActiveMethod ? (
                                                                <PaymentProofOneTap
                                                                    details={
                                                                        paymentDetails
                                                                    }
                                                                    action={
                                                                        storePaymentProof(
                                                                            request.invoice_id,
                                                                        ).url
                                                                    }
                                                                    onSuccess={() =>
                                                                        router.reload(
                                                                            {
                                                                                only: [
                                                                                    'requests',
                                                                                ],
                                                                            },
                                                                        )
                                                                    }
                                                                />
                                                            ) : (
                                                                <p className="text-sm text-destructive">
                                                                    {
                                                                        strings
                                                                            .paymentDetails
                                                                            .notConfiguredYet
                                                                    }
                                                                </p>
                                                            )}
                                                        </>
                                                    )}
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        disabled={
                                                            respondingId ===
                                                                request.id ||
                                                            request.invoice_status ===
                                                                'payment_pending_verification'
                                                        }
                                                        onClick={() =>
                                                            respond(
                                                                request,
                                                                false,
                                                            )
                                                        }
                                                    >
                                                        <X />
                                                        {t.decline}
                                                    </Button>
                                                </>
                                            ) : (
                                                <>
                                                    {request.payment_collection_method ===
                                                        'pay_directly' && (
                                                        <PaymentDetailsNote
                                                            details={
                                                                paymentDetails
                                                            }
                                                            title={
                                                                t.acceptedPayLaterTitle
                                                            }
                                                        />
                                                    )}

                                                    <div className="flex gap-2">
                                                        <Button
                                                            size="sm"
                                                            disabled={
                                                                respondingId ===
                                                                request.id
                                                            }
                                                            onClick={() =>
                                                                respond(
                                                                    request,
                                                                    true,
                                                                )
                                                            }
                                                        >
                                                            {respondingId ===
                                                            request.id ? (
                                                                <Spinner />
                                                            ) : (
                                                                <Check />
                                                            )}
                                                            {t.accept}
                                                        </Button>
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            disabled={
                                                                respondingId ===
                                                                request.id
                                                            }
                                                            onClick={() =>
                                                                respond(
                                                                    request,
                                                                    false,
                                                                )
                                                            }
                                                        >
                                                            <X />
                                                            {t.decline}
                                                        </Button>
                                                    </div>
                                                </>
                                            )}
                                        </>
                                    )}
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}

                <div className="inline-flex gap-1 rounded-xl bg-secondary p-1">
                    <button
                        type="button"
                        onClick={() => setTab('upcoming')}
                        className={
                            tab === 'upcoming'
                                ? 'rounded-lg bg-card px-3.5 py-1.5 text-sm font-medium shadow-xs'
                                : 'rounded-lg px-3.5 py-1.5 text-sm text-muted-foreground hover:text-foreground'
                        }
                    >
                        {t.upcoming} ({upcoming.length})
                    </button>
                    <button
                        type="button"
                        onClick={() => setTab('past')}
                        className={
                            tab === 'past'
                                ? 'rounded-lg bg-card px-3.5 py-1.5 text-sm font-medium shadow-xs'
                                : 'rounded-lg px-3.5 py-1.5 text-sm text-muted-foreground hover:text-foreground'
                        }
                    >
                        {t.past} ({past.length})
                    </button>
                </div>

                {visible.length === 0 ? (
                    <Card className="rounded-2xl border-dashed border-border shadow-none">
                        <CardContent className="flex flex-col items-center gap-2 py-12 text-center">
                            <div className="flex size-14 items-center justify-center rounded-full bg-secondary">
                                <Calendar className="size-7 text-primary" />
                            </div>
                            <p className="font-bold text-foreground">
                                {tab === 'upcoming'
                                    ? t.noUpcomingServices
                                    : t.noPastServices}
                            </p>
                            {tab === 'upcoming' && (
                                <p className="text-sm text-muted-foreground">
                                    {t.requestWheneverNeeded}
                                </p>
                            )}
                        </CardContent>
                    </Card>
                ) : (
                    <div className="flex flex-col gap-3">
                        {visible.map((appointment) => (
                            <Link
                                key={appointment.id}
                                href={show(appointment.id)}
                            >
                                <Card className="rounded-2xl border-border shadow-sm transition-colors hover:bg-secondary/40">
                                    <CardContent className="flex items-center gap-3 p-4">
                                        <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                                            <Wrench className="size-5" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate font-semibold text-foreground">
                                                {appointment.service_name ??
                                                    appointment.title}
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                {formatJobCardDateTime(
                                                    appointment.scheduled_start_at,
                                                    timezone,
                                                )}
                                            </p>
                                            {appointment.assigned_member && (
                                                <p className="flex items-center gap-1 text-xs text-muted-foreground">
                                                    <User className="size-3" />
                                                    {
                                                        appointment.assigned_member
                                                    }
                                                </p>
                                            )}
                                        </div>
                                        <div className="flex shrink-0 flex-col items-end gap-2">
                                            <AppointmentStatusBadge
                                                status={appointment.status}
                                            />
                                            <ChevronRight className="size-4 text-muted-foreground" />
                                        </div>
                                    </CardContent>
                                </Card>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}
