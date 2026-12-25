import { router } from '@inertiajs/react';
import { Check, X } from 'lucide-react';
import { useState } from 'react';
import PaymentProofController from '@/actions/App/Http/Controllers/PaymentProofController';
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
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { formatCalendarDate } from '@/lib/datetime';
import { formatMoney } from '@/lib/currency';
import type { Invoice, PaymentProof } from '@/types';

const STATUS_VARIANTS: Record<
    PaymentProof['status'],
    'warning' | 'success' | 'destructive'
> = {
    pending: 'warning',
    approved: 'success',
    declined: 'destructive',
};

export function PaymentProofsCard({ invoice }: { invoice: Invoice }) {
    const proofs = invoice.payment_proofs ?? [];
    const [declining, setDeclining] = useState<PaymentProof | null>(null);
    const [reason, setReason] = useState('');
    const [processing, setProcessing] = useState(false);

    if (proofs.length === 0) {
        return null;
    }

    function validate(proof: PaymentProof) {
        setProcessing(true);
        router.post(
            PaymentProofController.validate.url(proof.id),
            {},
            { preserveScroll: true, onFinish: () => setProcessing(false) },
        );
    }

    function submitDecline() {
        if (!declining) {
            return;
        }

        setProcessing(true);
        router.post(
            PaymentProofController.decline.url(declining.id),
            { reason },
            {
                preserveScroll: true,
                onFinish: () => {
                    setProcessing(false);
                    setDeclining(null);
                    setReason('');
                },
            },
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Payment proofs</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
                {proofs.map((proof) => (
                    <div
                        key={proof.id}
                        className="rounded-lg border p-4"
                        data-test={`payment-proof-${proof.id}`}
                    >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                                <p className="font-medium">
                                    {formatMoney(
                                        proof.amount,
                                        invoice.currency,
                                    )}{' '}
                                    — {proof.payment_method_label}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    Submitted by{' '}
                                    {proof.submitted_by ?? 'unknown'}
                                    {proof.submitted_by_type === 'employee'
                                        ? ' (team member, cash)'
                                        : ''}{' '}
                                    on {formatCalendarDate(proof.created_at)}
                                </p>
                                {proof.payment_reference && (
                                    <p className="text-sm text-muted-foreground">
                                        Reference: {proof.payment_reference}
                                    </p>
                                )}
                            </div>
                            <Badge variant={STATUS_VARIANTS[proof.status]}>
                                {proof.status_label}
                            </Badge>
                        </div>

                        {proof.photo_url && (
                            <a
                                href={proof.photo_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-3 inline-block overflow-hidden rounded-lg border"
                            >
                                <img
                                    src={proof.photo_url}
                                    alt="Payment proof"
                                    className="h-32 w-auto object-cover"
                                />
                            </a>
                        )}

                        {proof.status === 'declined' &&
                            proof.decline_reason && (
                                <p className="mt-2 text-sm text-destructive">
                                    Declined: {proof.decline_reason}
                                </p>
                            )}

                        {proof.can.review && (
                            <div className="mt-3 flex items-center gap-2">
                                <Button
                                    size="sm"
                                    disabled={processing}
                                    onClick={() => validate(proof)}
                                    data-test={`payment-proof-validate-${proof.id}`}
                                >
                                    {processing && <Spinner />}
                                    <Check />
                                    Validate
                                </Button>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => setDeclining(proof)}
                                    data-test={`payment-proof-decline-${proof.id}`}
                                >
                                    <X />
                                    Decline
                                </Button>
                            </div>
                        )}
                    </div>
                ))}
            </CardContent>

            <Dialog
                open={declining !== null}
                onOpenChange={(open) => !open && setDeclining(null)}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Decline this payment proof?</DialogTitle>
                        <DialogDescription>
                            The invoice goes back to its previous status and the
                            customer is notified with your reason.
                        </DialogDescription>
                    </DialogHeader>
                    <Textarea
                        value={reason}
                        onChange={(event) => setReason(event.target.value)}
                        placeholder="e.g. Amount doesn't match the invoice total"
                        required
                    />
                    <DialogFooter className="gap-2">
                        <DialogClose asChild>
                            <Button variant="secondary" type="button">
                                Back
                            </Button>
                        </DialogClose>
                        <Button
                            variant="destructive"
                            disabled={processing || reason.trim() === ''}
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
