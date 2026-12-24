import { Head, Link, router } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { InvoiceRowActions } from '@/components/invoices/invoice-row-actions';
import { InvoiceStatusBadge } from '@/components/invoices/invoice-status-badge';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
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
import { formatMoney } from '@/lib/currency';
import { formatCalendarDate } from '@/lib/datetime';
import { create, index } from '@/routes/invoices';
import type { Invoice, InvoiceCustomerOption, Paginated } from '@/types';

type Props = {
    invoices: Paginated<Invoice>;
    customers: InvoiceCustomerOption[];
    filters: {
        status: string;
        customer_id: string | number | null;
        search: string;
    };
};

const STATUS_TABS: { value: string; label: string }[] = [
    { value: 'all', label: 'Toutes' },
    { value: 'draft', label: 'Brouillons' },
    { value: 'issued', label: 'Émises' },
    { value: 'sent', label: 'Envoyées' },
    { value: 'paid', label: 'Payées' },
    { value: 'cancelled', label: 'Annulées' },
];

function formatDate(value: string | null): string {
    return value ? formatCalendarDate(value) : '—';
}

export default function InvoicesIndex({ invoices, customers, filters }: Props) {
    function updateFilters(next: Partial<Props['filters']>) {
        router.get(
            index(),
            { ...filters, ...next },
            { preserveState: true, replace: true },
        );
    }

    return (
        <>
            <Head title="Factures" />

            <div className="space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <Heading
                        title="Factures"
                        description="La facturation de votre organisation"
                    />
                    <Button asChild>
                        <Link href={create()}>
                            <Plus />
                            Ajouter une facture
                        </Link>
                    </Button>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                    <div className="inline-flex flex-wrap gap-1 rounded-lg bg-muted p-1">
                        {STATUS_TABS.map((tab) => (
                            <button
                                key={tab.value}
                                type="button"
                                onClick={() =>
                                    updateFilters({ status: tab.value })
                                }
                                className={
                                    filters.status === tab.value
                                        ? 'rounded-md bg-card px-3.5 py-1.5 text-sm shadow-xs'
                                        : 'rounded-md px-3.5 py-1.5 text-sm text-muted-foreground hover:bg-accent'
                                }
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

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

                    <Input
                        placeholder="Numéro de facture"
                        className="w-56"
                        defaultValue={filters.search}
                        onChange={(event) =>
                            updateFilters({ search: event.target.value })
                        }
                    />
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>
                            {invoices.total} facture{invoices.total === 1 ? '' : 's'}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="px-0">
                        {invoices.data.length === 0 && (
                            <p className="h-24 content-center text-center text-muted-foreground">
                                Aucune facture pour le moment.
                            </p>
                        )}

                        <div className="hidden xl:block">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="pl-6">
                                            Numéro
                                        </TableHead>
                                        <TableHead>Client</TableHead>
                                        <TableHead>Émise</TableHead>
                                        <TableHead>Échéance</TableHead>
                                        <TableHead>Total</TableHead>
                                        <TableHead>Payé</TableHead>
                                        <TableHead>Solde dû</TableHead>
                                        <TableHead>Statut</TableHead>
                                        <TableHead className="pr-6 text-right">
                                            Actions
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {invoices.data.map((invoice) => (
                                        <TableRow key={invoice.id}>
                                            <TableCell className="pl-6 font-medium">
                                                {invoice.invoice_number ?? '—'}
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {invoice.customer?.name ?? '—'}
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {formatDate(invoice.issue_date)}
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {formatDate(invoice.due_date)}
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {formatMoney(
                                                    invoice.total_amount,
                                                    invoice.currency,
                                                )}
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {formatMoney(
                                                    invoice.amount_paid,
                                                    invoice.currency,
                                                )}
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {formatMoney(
                                                    invoice.balance_due,
                                                    invoice.currency,
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <InvoiceStatusBadge
                                                    status={invoice.status}
                                                    isOverdue={invoice.is_overdue}
                                                />
                                            </TableCell>
                                            <TableCell className="pr-6">
                                                <InvoiceRowActions
                                                    invoice={invoice}
                                                />
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>

                        <div className="flex flex-col gap-3 p-4 xl:hidden">
                            {invoices.data.map((invoice) => (
                                <div
                                    key={invoice.id}
                                    className="rounded-lg border bg-card p-4"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <p className="font-medium">
                                            {invoice.invoice_number ?? '—'}
                                        </p>
                                        <InvoiceStatusBadge
                                            status={invoice.status}
                                            isOverdue={invoice.is_overdue}
                                        />
                                    </div>
                                    <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                                        <div>
                                            <p className="text-muted-foreground">
                                                Client
                                            </p>
                                            <p>
                                                {invoice.customer?.name ?? '—'}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">
                                                Émise
                                            </p>
                                            <p>
                                                {formatDate(
                                                    invoice.issue_date,
                                                )}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">
                                                Échéance
                                            </p>
                                            <p>
                                                {formatDate(invoice.due_date)}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">
                                                Total
                                            </p>
                                            <p>
                                                {formatMoney(
                                                    invoice.total_amount,
                                                    invoice.currency,
                                                )}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">
                                                Payé
                                            </p>
                                            <p>
                                                {formatMoney(
                                                    invoice.amount_paid,
                                                    invoice.currency,
                                                )}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">
                                                Solde dû
                                            </p>
                                            <p>
                                                {formatMoney(
                                                    invoice.balance_due,
                                                    invoice.currency,
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="mt-3 flex justify-end">
                                        <InvoiceRowActions invoice={invoice} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                <Pagination links={invoices.links} />
            </div>
        </>
    );
}

InvoicesIndex.layout = {
    breadcrumbs: [{ title: 'Factures', href: index() }],
};
