import { Head } from '@inertiajs/react';
import { Download, Receipt } from 'lucide-react';
import { InvoiceStatusBadge } from '@/components/invoices/invoice-status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { formatCalendarDate } from '@/lib/datetime';
import { formatMoney } from '@/lib/currency';
import { pdf } from '@/routes/client/invoices';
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

function isOverdue(invoice: ClientInvoice): boolean {
    if (invoice.status !== 'issued' && invoice.status !== 'sent') {
        return false;
    }

    return invoice.due_date !== null && new Date(invoice.due_date) < new Date();
}

export default function ClientInvoicesIndex({ invoices, paymentDetails }: Props) {
    const hasPaymentDetails = Boolean(
        paymentDetails.mobile_money_number || paymentDetails.beneficiary_name || paymentDetails.instructions,
    );

    return (
        <>
            <Head title="Invoices" />

            <div className="space-y-6">
                <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Invoices</h1>

                {invoices.length === 0 ? (
                    <Card className="rounded-2xl border-dashed border-border shadow-none">
                        <CardContent className="flex flex-col items-center gap-2 py-12 text-center">
                            <div className="flex size-14 items-center justify-center rounded-full bg-secondary">
                                <Receipt className="size-7 text-primary" />
                            </div>
                            <p className="font-bold text-foreground">No invoices yet</p>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="flex flex-col gap-3">
                        {invoices.map((invoice) => {
                            const overdue = isOverdue(invoice);
                            const unpaid = invoice.status === 'issued' || invoice.status === 'sent';

                            return (
                                <Card key={invoice.id} className="rounded-2xl border-border shadow-sm">
                                    <CardContent className="space-y-3 p-4">
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <p className="font-semibold text-foreground">{invoice.invoice_number}</p>
                                                <p className="text-sm text-muted-foreground">
                                                    Due{' '}
                                                    {invoice.due_date
                                                        ? formatCalendarDate(invoice.due_date)
                                                        : '—'}
                                                </p>
                                            </div>
                                            <InvoiceStatusBadge status={invoice.status} isOverdue={overdue} />
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-lg font-bold text-foreground">
                                                {formatMoney(invoice.total_amount, invoice.currency)}
                                            </span>
                                            <Button variant="outline" size="sm" asChild>
                                                <a href={pdf(invoice.id).url}>
                                                    <Download />
                                                    PDF
                                                </a>
                                            </Button>
                                        </div>
                                        {unpaid && (
                                            <div className="rounded-lg bg-secondary/60 p-3 text-sm">
                                                {hasPaymentDetails ? (
                                                    <>
                                                        <p className="font-medium text-foreground">How to pay</p>
                                                        {paymentDetails.mobile_money_number && (
                                                            <p className="text-muted-foreground">
                                                                Mobile Money:{' '}
                                                                <span className="font-medium text-foreground">
                                                                    {paymentDetails.mobile_money_number}
                                                                </span>
                                                            </p>
                                                        )}
                                                        {paymentDetails.beneficiary_name && (
                                                            <p className="text-muted-foreground">
                                                                Beneficiary:{' '}
                                                                <span className="font-medium text-foreground">
                                                                    {paymentDetails.beneficiary_name}
                                                                </span>
                                                            </p>
                                                        )}
                                                        {paymentDetails.instructions && (
                                                            <p className="mt-1 text-muted-foreground">
                                                                {paymentDetails.instructions}
                                                            </p>
                                                        )}
                                                        <p className="mt-1 text-xs text-muted-foreground">
                                                            Already paid? Contact us with your payment details and
                                                            we'll confirm it.
                                                        </p>
                                                    </>
                                                ) : (
                                                    <p className="text-muted-foreground">
                                                        Please contact us to arrange payment.
                                                    </p>
                                                )}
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
