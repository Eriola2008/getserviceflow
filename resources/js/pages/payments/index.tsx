import { Head, Link, router } from '@inertiajs/react';
import Heading from '@/components/heading';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Pagination } from '@/components/ui/pagination';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useOrganizationTimezone } from '@/hooks/use-organization-timezone';
import { formatMoney } from '@/lib/currency';
import { formatOrgDate } from '@/lib/datetime';
import { edit as editInvoice } from '@/routes/invoices';
import { index } from '@/routes/payments';
import type {
    InvoiceCustomerOption,
    Paginated,
    Payment,
    PaymentMethodValue,
} from '@/types';

type Props = {
    payments: Paginated<Payment>;
    customers: InvoiceCustomerOption[];
    filters: {
        customer_id: string | number | null;
        payment_method: string;
    };
};

const PAYMENT_METHOD_LABELS: Record<PaymentMethodValue, string> = {
    cash: 'Espèces',
    bank_transfer: 'Virement bancaire',
    cheque: 'Chèque',
    mobile_money: 'Mobile Money',
    other: 'Autre',
};

export default function PaymentsIndex({ payments, customers, filters }: Props) {
    const timezone = useOrganizationTimezone();

    function updateFilters(next: Partial<Props['filters']>) {
        router.get(
            index(),
            { ...filters, ...next },
            { preserveState: true, replace: true },
        );
    }

    return (
        <>
            <Head title="Paiements" />

            <div className="space-y-6">
                <Heading
                    title="Paiements"
                    description="Historique des paiements enregistrés, toutes factures confondues"
                />

                <div className="flex flex-wrap items-center gap-4">
                    <Select
                        value={
                            filters.customer_id
                                ? String(filters.customer_id)
                                : 'all'
                        }
                        onValueChange={(value) =>
                            updateFilters({
                                customer_id: value === 'all' ? null : value,
                            })
                        }
                    >
                        <SelectTrigger className="w-48">
                            <SelectValue placeholder="Client" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">
                                Tous les clients
                            </SelectItem>
                            {customers.map((customer) => (
                                <SelectItem
                                    key={customer.id}
                                    value={String(customer.id)}
                                >
                                    {customer.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Select
                        value={filters.payment_method || 'all'}
                        onValueChange={(value) =>
                            updateFilters({
                                payment_method: value === 'all' ? '' : value,
                            })
                        }
                    >
                        <SelectTrigger className="w-48">
                            <SelectValue placeholder="Méthode de paiement" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Toutes les méthodes</SelectItem>
                            {(
                                Object.keys(
                                    PAYMENT_METHOD_LABELS,
                                ) as PaymentMethodValue[]
                            ).map((value) => (
                                <SelectItem key={value} value={value}>
                                    {PAYMENT_METHOD_LABELS[value]}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>
                            {payments.total} paiement{payments.total === 1 ? '' : 's'}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="px-0">
                        {payments.data.length === 0 && (
                            <p className="h-24 content-center text-center text-muted-foreground">
                                Aucun paiement pour le moment.
                            </p>
                        )}

                        <div className="hidden xl:block">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="pl-6">
                                            Référence
                                        </TableHead>
                                        <TableHead>Client</TableHead>
                                        <TableHead>Facture</TableHead>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Montant</TableHead>
                                        <TableHead className="pr-6">
                                            Méthode
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {payments.data.map((payment) => (
                                        <TableRow key={payment.id}>
                                            <TableCell className="pl-6 font-medium">
                                                {payment.payment_reference ??
                                                    '—'}
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {payment.customer?.name ?? '—'}
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {payment.invoice ? (
                                                    <Link
                                                        href={editInvoice(
                                                            payment.invoice
                                                                .id,
                                                        )}
                                                        className="underline underline-offset-2"
                                                    >
                                                        {payment.invoice
                                                            .invoice_number ??
                                                            '—'}
                                                    </Link>
                                                ) : (
                                                    '—'
                                                )}
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {formatOrgDate(
                                                    payment.paid_at,
                                                    timezone,
                                                )}
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {formatMoney(
                                                    payment.amount,
                                                    payment.currency,
                                                )}
                                            </TableCell>
                                            <TableCell className="pr-6 text-muted-foreground">
                                                {
                                                    PAYMENT_METHOD_LABELS[
                                                        payment.payment_method
                                                    ]
                                                }
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>

                        <div className="flex flex-col gap-3 p-4 xl:hidden">
                            {payments.data.map((payment) => (
                                <div
                                    key={payment.id}
                                    className="rounded-lg border bg-card p-4"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <p className="font-medium">
                                            {payment.payment_reference ?? '—'}
                                        </p>
                                        <Badge variant="outline">
                                            {
                                                PAYMENT_METHOD_LABELS[
                                                    payment.payment_method
                                                ]
                                            }
                                        </Badge>
                                    </div>

                                    <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                                        <div>
                                            <p className="text-muted-foreground">
                                                Client
                                            </p>
                                            <p>
                                                {payment.customer?.name ?? '—'}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">
                                                Facture
                                            </p>
                                            <p>
                                                {payment.invoice ? (
                                                    <Link
                                                        href={editInvoice(
                                                            payment.invoice
                                                                .id,
                                                        )}
                                                        className="underline underline-offset-2"
                                                    >
                                                        {payment.invoice
                                                            .invoice_number ??
                                                            '—'}
                                                    </Link>
                                                ) : (
                                                    '—'
                                                )}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">
                                                Date
                                            </p>
                                            <p>
                                                {formatOrgDate(
                                                    payment.paid_at,
                                                    timezone,
                                                )}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">
                                                Montant
                                            </p>
                                            <p>
                                                {formatMoney(
                                                    payment.amount,
                                                    payment.currency,
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                <Pagination links={payments.links} />
            </div>
        </>
    );
}

PaymentsIndex.layout = {
    breadcrumbs: [{ title: 'Paiements', href: index() }],
};
