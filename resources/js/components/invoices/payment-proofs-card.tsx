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
import { useAppLanguage } from '@/lib/app-i18n';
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

function toPaymentOneTapKey(
    value: PaymentProof['payment_method'],
):
    | 'cash'
    | 'bankTransfer'
    | 'cheque'
    | 'mobileMoney'
    | 'card'
    | 'paypal'
    | 'other' {
    const map = {
        cash: 'cash',
        bank_transfer: 'bankTransfer',
        cheque: 'cheque',
        mobile_money: 'mobileMoney',
        card: 'card',
        paypal: 'paypal',
        other: 'other',
    } as const;

    return map[value];
}

export function PaymentProofsCard({ invoice }: { invoice: Invoice }) {
    const { strings } = useAppLanguage();
    const t = strings.paymentProofsCard;
    const STATUS_LABEL: Record<PaymentProof['status'], string> =
        strings.paymentProofStatus;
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
                <CardTitle>{t.title}</CardTitle>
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
                                    —{' '}
                                    {
                                        strings.paymentOneTap[
                                            toPaymentOneTapKey(
                                                proof.payment_method,
                                            )
                                        ]
                                    }
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    {t.submittedByPrefix}
                                    {proof.submitted_by ?? t.unknownSubmitter}
                                    {proof.submitted_by_type === 'employee'
                                        ? t.teamMemberCashSuffix
                                        : ''}
                                    {t.onDatePrefix}
                                    {formatCalendarDate(proof.created_at)}
                                </p>
                                {proof.payment_reference && (
                                    <p className="text-sm text-muted-foreground">
                                        {t.referencePrefix}
                                        {proof.payment_reference}
                                    </p>
                                )}
                            </div>
                            <Badge variant={STATUS_VARIANTS[proof.status]}>
                                {STATUS_LABEL[proof.status]}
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
                                    alt={t.photoAlt}
                                    className="h-32 w-auto object-cover"
                                />
                            </a>
                        )}

                        {proof.status === 'declined' &&
                            proof.decline_reason && (
                                <p className="mt-2 text-sm text-destructive">
                                    {t.declinedPrefix}
                                    {proof.decline_reason}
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
                                    {t.validate}
                                </Button>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => setDeclining(proof)}
                                    data-test={`payment-proof-decline-${proof.id}`}
                                >
                                    <X />
                                    {t.decline}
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
                        <DialogTitle>{t.declineTitle}</DialogTitle>
                        <DialogDescription>
                            {t.declineDescription}
                        </DialogDescription>
                    </DialogHeader>
                    <Textarea
                        value={reason}
                        onChange={(event) => setReason(event.target.value)}
                        placeholder={t.declineReasonPlaceholder}
                        required
                    />
                    <DialogFooter className="gap-2">
                        <DialogClose asChild>
                            <Button variant="secondary" type="button">
                                {strings.transitionActions.back}
                            </Button>
                        </DialogClose>
                        <Button
                            variant="destructive"
                            disabled={processing || reason.trim() === ''}
                            onClick={submitDecline}
                        >
                            {processing && <Spinner />}
                            {t.decline}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </Card>
    );
}
