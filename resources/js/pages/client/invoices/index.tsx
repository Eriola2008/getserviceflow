import { Head, usePoll } from '@inertiajs/react';
import { Banknote, Download, Receipt } from 'lucide-react';
import { InvoiceStatusBadge } from '@/components/invoices/invoice-status-badge';
import {
    PaymentDetailsNote,
    type PaymentDetails,
} from '@/components/payment-details-note';
import { PaymentProofOneTap } from '@/components/payment-proof-one-tap';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { formatCalendarDate } from '@/lib/datetime';
import { formatMoney } from '@/lib/currency';
import { pdf } from '@/routes/client/invoices';
import { store as storePaymentProof } from '@/routes/client/invoices/payment-proofs';
import type { InvoiceStatusValue } from '@/types';

type ClientInvoice = {
    id: number;
    invoice_number: string;
    status: InvoiceStatusValue;
    status_label: string;
    issue_date: string | null;
    due_date: string | null;
    total_amount: string;
    currency: string;
    payment_collection_method: 'cash_to_employee' | 'pay_directly' | null;
    employee_name: string | null;
};

type Props = {
    invoices: ClientInvoice[];
    paymentDetails: PaymentDetails;
};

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
    // Correctif de précision (2026-12-25) : une facture nouvellement émise, ou un paiement
    // validé/refusé, doivent apparaître ici sans rechargement manuel.
    usePoll(15000, { only: ['invoices'] });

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
                                        {unpaid &&
                                            invoice.payment_collection_method ===
                                                'cash_to_employee' && (
                                                <div className="rounded-lg bg-secondary/60 p-3 text-sm">
                                                    <p className="flex items-center gap-1.5 font-medium text-foreground">
                                                        <Banknote className="size-4" />
                                                        Pay on site
                                                    </p>
                                                    <p className="mt-1 text-muted-foreground">
                                                        {invoice.employee_name
                                                            ? `Pay ${invoice.employee_name} directly, in cash, once the job is done.`
                                                            : 'Pay the team member directly, in cash, once the job is done.'}{' '}
                                                        No action needed here —
                                                        they'll confirm they
                                                        received it.
                                                    </p>
                                                </div>
                                            )}
                                        {unpaid &&
                                            invoice.payment_collection_method !==
                                                'cash_to_employee' && (
                                                <div className="space-y-2">
                                                    <PaymentDetailsNote
                                                        details={paymentDetails}
                                                    />
                                                    <PaymentProofOneTap
                                                        details={paymentDetails}
                                                        action={
                                                            storePaymentProof(
                                                                invoice.id,
                                                            ).url
                                                        }
                                                    />
                                                </div>
                                            )}
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                )}
            </div>
        </>
    );
}
