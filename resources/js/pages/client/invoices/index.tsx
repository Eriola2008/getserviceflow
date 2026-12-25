import { Head, useForm, usePoll } from '@inertiajs/react';
import { Download, Receipt, Upload } from 'lucide-react';
import { useState } from 'react';
import { InvoiceStatusBadge } from '@/components/invoices/invoice-status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import InputError from '@/components/input-error';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { formatCalendarDate } from '@/lib/datetime';
import { formatMoney } from '@/lib/currency';
import { pdf } from '@/routes/client/invoices';
import { store as storePaymentProof } from '@/routes/client/invoices/payment-proofs';
import type { InvoiceStatusValue, PaymentMethodValue } from '@/types';

type ClientInvoice = {
    id: number;
    invoice_number: string;
    status: InvoiceStatusValue;
    status_label: string;
    issue_date: string | null;
    due_date: string | null;
    total_amount: string;
    currency: string;
};

type PaymentDetails = {
    mobile_money_number: string | null;
    beneficiary_name: string | null;
    instructions: string | null;
};

type Props = {
    invoices: ClientInvoice[];
    paymentDetails: PaymentDetails;
};

const PAYMENT_METHODS: { value: PaymentMethodValue; label: string }[] = [
    { value: 'cash', label: 'Cash' },
    { value: 'mobile_money', label: 'Mobile Money' },
    { value: 'bank_transfer', label: 'Bank transfer' },
    { value: 'cheque', label: 'Cheque' },
    { value: 'other', label: 'Other' },
];

function isOverdue(invoice: ClientInvoice): boolean {
    if (invoice.status !== 'issued' && invoice.status !== 'sent') {
        return false;
    }

    return invoice.due_date !== null && new Date(invoice.due_date) < new Date();
}

export default function ClientInvoicesIndex({
    invoices,
    paymentDetails,
}: Props) {
    const hasPaymentDetails = Boolean(
        paymentDetails.mobile_money_number ||
        paymentDetails.beneficiary_name ||
        paymentDetails.instructions,
    );
    const [submittingFor, setSubmittingFor] = useState<ClientInvoice | null>(
        null,
    );

    // Correctif de précision (2026-12-25) : une facture nouvellement émise, ou un paiement
    // validé/refusé, doivent apparaître ici sans rechargement manuel.
    usePoll(15000, { only: ['invoices'] });

    const form = useForm<{
        amount: string;
        paid_at: string;
        payment_method: PaymentMethodValue | '';
        payment_reference: string;
        photo: File | null;
    }>({
        amount: '',
        paid_at: new Date().toISOString().slice(0, 10),
        payment_method: '',
        payment_reference: '',
        photo: null,
    });

    function openSubmitDialog(invoice: ClientInvoice) {
        form.reset();
        form.setData('amount', invoice.total_amount);
        setSubmittingFor(invoice);
    }

    function submitProof() {
        if (!submittingFor) {
            return;
        }

        form.post(storePaymentProof(submittingFor.id).url, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setSubmittingFor(null);
                form.reset();
            },
        });
    }

    return (
        <>
            <Head title="Invoices" />

            <div className="space-y-6">
                <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                    Invoices
                </h1>

                {invoices.length === 0 ? (
                    <Card className="rounded-2xl border-dashed border-border shadow-none">
                        <CardContent className="flex flex-col items-center gap-2 py-12 text-center">
                            <div className="flex size-14 items-center justify-center rounded-full bg-secondary">
                                <Receipt className="size-7 text-primary" />
                            </div>
                            <p className="font-bold text-foreground">
                                No invoices yet
                            </p>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="flex flex-col gap-3">
                        {invoices.map((invoice) => {
                            const overdue = isOverdue(invoice);
                            const unpaid =
                                invoice.status === 'issued' ||
                                invoice.status === 'sent';
                            const pendingVerification =
                                invoice.status ===
                                'payment_pending_verification';

                            return (
                                <Card
                                    key={invoice.id}
                                    className="rounded-2xl border-border shadow-sm"
                                >
                                    <CardContent className="space-y-3 p-4">
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <p className="font-semibold text-foreground">
                                                    {invoice.invoice_number}
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    Due{' '}
                                                    {invoice.due_date
                                                        ? formatCalendarDate(
                                                              invoice.due_date,
                                                          )
                                                        : '—'}
                                                </p>
                                            </div>
                                            <InvoiceStatusBadge
                                                status={invoice.status}
                                                isOverdue={overdue}
                                            />
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-lg font-bold text-foreground">
                                                {formatMoney(
                                                    invoice.total_amount,
                                                    invoice.currency,
                                                )}
                                            </span>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                asChild
                                            >
                                                <a href={pdf(invoice.id).url}>
                                                    <Download />
                                                    PDF
                                                </a>
                                            </Button>
                                        </div>
                                        {pendingVerification && (
                                            <div className="rounded-lg bg-secondary/60 p-3 text-sm text-muted-foreground">
                                                We're verifying your payment —
                                                we'll let you know as soon as
                                                it's confirmed.
                                            </div>
                                        )}
                                        {unpaid && (
                                            <div className="rounded-lg bg-secondary/60 p-3 text-sm">
                                                {hasPaymentDetails ? (
                                                    <>
                                                        <p className="font-medium text-foreground">
                                                            How to pay
                                                        </p>
                                                        {paymentDetails.mobile_money_number && (
                                                            <p className="text-muted-foreground">
                                                                Mobile Money:{' '}
                                                                <span className="font-medium text-foreground">
                                                                    {
                                                                        paymentDetails.mobile_money_number
                                                                    }
                                                                </span>
                                                            </p>
                                                        )}
                                                        {paymentDetails.beneficiary_name && (
                                                            <p className="text-muted-foreground">
                                                                Beneficiary:{' '}
                                                                <span className="font-medium text-foreground">
                                                                    {
                                                                        paymentDetails.beneficiary_name
                                                                    }
                                                                </span>
                                                            </p>
                                                        )}
                                                        {paymentDetails.instructions && (
                                                            <p className="mt-1 text-muted-foreground">
                                                                {
                                                                    paymentDetails.instructions
                                                                }
                                                            </p>
                                                        )}
                                                    </>
                                                ) : (
                                                    <p className="text-muted-foreground">
                                                        Please contact us to
                                                        arrange payment.
                                                    </p>
                                                )}
                                                <Button
                                                    size="sm"
                                                    className="mt-2"
                                                    onClick={() =>
                                                        openSubmitDialog(
                                                            invoice,
                                                        )
                                                    }
                                                >
                                                    <Upload />
                                                    I've paid — submit proof
                                                </Button>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                )}
            </div>

            <Dialog
                open={submittingFor !== null}
                onOpenChange={(open) => !open && setSubmittingFor(null)}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Submit payment proof</DialogTitle>
                        <DialogDescription>
                            An owner or manager will review this and confirm
                            your payment. This is not automatic.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4">
                        <div className="grid gap-2">
                            <Label htmlFor="amount">Amount paid</Label>
                            <Input
                                id="amount"
                                type="number"
                                step="0.01"
                                min="0"
                                value={form.data.amount}
                                onChange={(event) =>
                                    form.setData('amount', event.target.value)
                                }
                            />
                            <InputError message={form.errors.amount} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="paid_at">Payment date</Label>
                            <Input
                                id="paid_at"
                                type="date"
                                value={form.data.paid_at}
                                onChange={(event) =>
                                    form.setData('paid_at', event.target.value)
                                }
                            />
                            <InputError message={form.errors.paid_at} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="payment_method">
                                Payment method
                            </Label>
                            <Select
                                value={form.data.payment_method}
                                onValueChange={(value) =>
                                    form.setData(
                                        'payment_method',
                                        value as PaymentMethodValue,
                                    )
                                }
                            >
                                <SelectTrigger id="payment_method">
                                    <SelectValue placeholder="Select a method" />
                                </SelectTrigger>
                                <SelectContent>
                                    {PAYMENT_METHODS.map((method) => (
                                        <SelectItem
                                            key={method.value}
                                            value={method.value}
                                        >
                                            {method.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <InputError message={form.errors.payment_method} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="payment_reference">
                                Reference{' '}
                                <span className="text-muted-foreground">
                                    (optional)
                                </span>
                            </Label>
                            <Input
                                id="payment_reference"
                                value={form.data.payment_reference}
                                onChange={(event) =>
                                    form.setData(
                                        'payment_reference',
                                        event.target.value,
                                    )
                                }
                            />
                            <InputError
                                message={form.errors.payment_reference}
                            />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="photo">
                                Proof (photo or screenshot)
                            </Label>
                            <Input
                                id="photo"
                                type="file"
                                accept="image/*"
                                onChange={(event) =>
                                    form.setData(
                                        'photo',
                                        event.target.files?.[0] ?? null,
                                    )
                                }
                            />
                            <InputError message={form.errors.photo} />
                        </div>
                    </div>

                    <DialogFooter className="gap-2">
                        <DialogClose asChild>
                            <Button variant="secondary" type="button">
                                Back
                            </Button>
                        </DialogClose>
                        <Button
                            disabled={form.processing}
                            onClick={submitProof}
                        >
                            {form.processing && <Spinner />}
                            Submit
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
