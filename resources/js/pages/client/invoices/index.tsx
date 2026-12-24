import { Head } from '@inertiajs/react';
import { Receipt } from 'lucide-react';
import { InvoiceStatusBadge } from '@/components/invoices/invoice-status-badge';
import { Card, CardContent } from '@/components/ui/card';
import { formatCalendarDate } from '@/lib/datetime';
import { formatMoney } from '@/lib/currency';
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

type Props = {
    invoices: ClientInvoice[];
};

function isOverdue(invoice: ClientInvoice): boolean {
    if (invoice.status !== 'issued' && invoice.status !== 'sent') {
        return false;
    }

    return invoice.due_date !== null && new Date(invoice.due_date) < new Date();
}

export default function ClientInvoicesIndex({ invoices }: Props) {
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
                                            {unpaid && (
                                                <span className="text-xs text-muted-foreground">
                                                    Please contact us to arrange payment
                                                </span>
                                            )}
                                        </div>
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
