import { Head } from '@inertiajs/react';
import Heading from '@/components/heading';
import { InvoiceStatusBadge } from '@/components/invoices/invoice-status-badge';
import { Card, CardContent } from '@/components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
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

export default function ClientInvoicesIndex({ invoices }: Props) {
    return (
        <>
            <Head title="Factures" />

            <div className="space-y-6">
                <Heading title="Factures" description="Vos factures avec nous" />

                <Card>
                    <CardContent className="overflow-x-auto p-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>N° de facture</TableHead>
                                    <TableHead>Date d'émission</TableHead>
                                    <TableHead>Date d'échéance</TableHead>
                                    <TableHead>Total</TableHead>
                                    <TableHead>Statut</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {invoices.length === 0 && (
                                    <TableRow>
                                        <TableCell
                                            colSpan={5}
                                            className="py-8 text-center text-muted-foreground"
                                        >
                                            Aucune facture pour le moment.
                                        </TableCell>
                                    </TableRow>
                                )}
                                {invoices.map((invoice) => (
                                    <TableRow key={invoice.id}>
                                        <TableCell>{invoice.invoice_number}</TableCell>
                                        <TableCell>
                                            {invoice.issue_date ? formatCalendarDate(invoice.issue_date) : '—'}
                                        </TableCell>
                                        <TableCell>
                                            {invoice.due_date ? formatCalendarDate(invoice.due_date) : '—'}
                                        </TableCell>
                                        <TableCell>
                                            {formatMoney(invoice.total_amount, invoice.currency)}
                                        </TableCell>
                                        <TableCell>
                                            <InvoiceStatusBadge status={invoice.status} />
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}
