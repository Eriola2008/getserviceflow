import { router } from '@inertiajs/react';
import { useState } from 'react';
import AppointmentController from '@/actions/App/Http/Controllers/AppointmentController';
import { Badge } from '@/components/ui/badge';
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { formatMoney } from '@/lib/currency';
import type { Appointment } from '@/types';

const STATUS_VARIANT = {
    pending: 'warning',
    approved: 'success',
    declined: 'destructive',
} as const;

/**
 * AJOUT 2 C (2026-12-25) : "aucun démarrage tant que le prix final n'est pas clair pour tout le
 * monde" — cette carte couvre les 3 rôles concernés sur la même page : l'employé qui propose, et
 * owner/manager qui approuve (éventuellement en corrigeant) ou refuse. Les boutons affichés
 * dépendent entièrement de `appointment.can`, jamais d'une déduction de rôle côté frontend.
 */
export function PriceAdjustmentCard({
    appointment,
}: {
    appointment: Appointment;
}) {
    const [proposing, setProposing] = useState(false);
    const [reviewing, setReviewing] = useState<'approve' | 'decline' | null>(
        null,
    );
    const [newPrice, setNewPrice] = useState('');
    const [reason, setReason] = useState('');
    const [correctedPrice, setCorrectedPrice] = useState('');
    const [declineReason, setDeclineReason] = useState('');
    const [processing, setProcessing] = useState(false);

    const status = appointment.price_adjustment_status;

    if (
        !appointment.can.proposePriceAdjustment &&
        !appointment.can.reviewPriceAdjustment &&
        status === null
    ) {
        return null;
    }

    function submitPropose() {
        setProcessing(true);
        router.post(
            AppointmentController.proposePriceAdjustment.url(appointment.id),
            { adjusted_price: newPrice, reason },
            {
                preserveScroll: true,
                onFinish: () => {
                    setProcessing(false);
                    setProposing(false);
                    setNewPrice('');
                    setReason('');
                },
            },
        );
    }

    function submitApprove() {
        setProcessing(true);
        router.post(
            AppointmentController.approvePriceAdjustment.url(appointment.id),
            { corrected_price: correctedPrice || null },
            {
                preserveScroll: true,
                onFinish: () => {
                    setProcessing(false);
                    setReviewing(null);
                    setCorrectedPrice('');
                },
            },
        );
    }

    function submitDecline() {
        setProcessing(true);
        router.post(
            AppointmentController.declinePriceAdjustment.url(appointment.id),
            { reason: declineReason },
            {
                preserveScroll: true,
                onFinish: () => {
                    setProcessing(false);
                    setReviewing(null);
                    setDeclineReason('');
                },
            },
        );
    }

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-3">
                <CardTitle>On-site price adjustment</CardTitle>
                {status && (
                    <Badge variant={STATUS_VARIANT[status]}>{status}</Badge>
                )}
            </CardHeader>
            <CardContent className="space-y-3">
                {status === null && (
                    <p className="text-sm text-muted-foreground">
                        If the real work differs from the request, you can
                        propose a new price before starting. The job cannot
                        start until it is agreed by everyone.
                    </p>
                )}

                {status !== null && (
                    <dl className="grid grid-cols-2 gap-3 text-sm">
                        <div>
                            <dt className="text-muted-foreground">
                                Proposed price
                            </dt>
                            <dd className="font-medium">
                                {formatMoney(
                                    appointment.adjusted_price ?? '0',
                                    appointment.currency,
                                )}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-muted-foreground">
                                Proposed by
                            </dt>
                            <dd>
                                {appointment.price_adjusted_by?.name ?? '—'}
                            </dd>
                        </div>
                        {appointment.adjustment_reason && (
                            <div className="col-span-2">
                                <dt className="text-muted-foreground">
                                    Reason
                                </dt>
                                <dd>{appointment.adjustment_reason}</dd>
                            </div>
                        )}
                        {status === 'declined' &&
                            appointment.price_adjustment_decline_reason && (
                                <div className="col-span-2">
                                    <dt className="text-muted-foreground">
                                        Decline reason
                                    </dt>
                                    <dd>
                                        {
                                            appointment.price_adjustment_decline_reason
                                        }
                                    </dd>
                                </div>
                            )}
                    </dl>
                )}

                <div className="flex flex-wrap gap-2">
                    {appointment.can.proposePriceAdjustment && (
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setProposing(true)}
                        >
                            Propose a different price
                        </Button>
                    )}
                    {appointment.can.reviewPriceAdjustment &&
                        status === 'pending' && (
                            <>
                                <Button
                                    size="sm"
                                    onClick={() => setReviewing('approve')}
                                >
                                    Approve
                                </Button>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => setReviewing('decline')}
                                >
                                    Decline
                                </Button>
                            </>
                        )}
                </div>
            </CardContent>

            <Dialog open={proposing} onOpenChange={setProposing}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Propose a new price</DialogTitle>
                        <DialogDescription>
                            Sent to the owner/manager for review — the job
                            cannot start until it is approved or declined.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div className="grid gap-2">
                            <Label htmlFor="adjusted_price">New price</Label>
                            <Input
                                id="adjusted_price"
                                type="number"
                                step="0.01"
                                min="0"
                                value={newPrice}
                                onChange={(event) =>
                                    setNewPrice(event.target.value)
                                }
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="reason">Reason</Label>
                            <Textarea
                                id="reason"
                                value={reason}
                                onChange={(event) =>
                                    setReason(event.target.value)
                                }
                            />
                        </div>
                    </div>
                    <DialogFooter className="gap-2">
                        <DialogClose asChild>
                            <Button variant="secondary" type="button">
                                Back
                            </Button>
                        </DialogClose>
                        <Button
                            disabled={processing || !newPrice || !reason}
                            onClick={submitPropose}
                        >
                            {processing && <Spinner />}
                            Send for review
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog
                open={reviewing === 'approve'}
                onOpenChange={(open) => !open && setReviewing(null)}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Approve the price adjustment?</DialogTitle>
                        <DialogDescription>
                            Leave blank to approve exactly{' '}
                            {formatMoney(
                                appointment.adjusted_price ?? '0',
                                appointment.currency,
                            )}
                            , or enter your own corrected amount instead.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-2">
                        <Label htmlFor="corrected_price">
                            Corrected price (optional)
                        </Label>
                        <Input
                            id="corrected_price"
                            type="number"
                            step="0.01"
                            min="0"
                            value={correctedPrice}
                            onChange={(event) =>
                                setCorrectedPrice(event.target.value)
                            }
                        />
                    </div>
                    <DialogFooter className="gap-2">
                        <DialogClose asChild>
                            <Button variant="secondary" type="button">
                                Back
                            </Button>
                        </DialogClose>
                        <Button disabled={processing} onClick={submitApprove}>
                            {processing && <Spinner />}
                            Approve
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog
                open={reviewing === 'decline'}
                onOpenChange={(open) => !open && setReviewing(null)}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Decline the price adjustment?</DialogTitle>
                        <DialogDescription>
                            The original price stays unchanged. The team member
                            is notified.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-2">
                        <Label htmlFor="decline_reason">Reason</Label>
                        <Textarea
                            id="decline_reason"
                            value={declineReason}
                            onChange={(event) =>
                                setDeclineReason(event.target.value)
                            }
                        />
                    </div>
                    <DialogFooter className="gap-2">
                        <DialogClose asChild>
                            <Button variant="secondary" type="button">
                                Back
                            </Button>
                        </DialogClose>
                        <Button
                            variant="destructive"
                            disabled={processing || !declineReason}
                            onClick={submitDecline}
                        >
                            {processing && <Spinner />}
                            Decline
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </Card>
    );
}
