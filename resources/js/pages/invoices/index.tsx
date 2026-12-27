import { Head, Link, router, usePoll } from '@inertiajs/react';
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
import { useAppLanguage } from '@/lib/app-i18n';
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

function formatDate(value: string | null): string {
    return value ? formatCalendarDate(value) : '—';
}

export default function InvoicesIndex({ invoices, customers, filters }: Props) {
    const { strings } = useAppLanguage();
    const t = strings.invoicesIndex;
    const STATUS_TABS: { value: string; label: string }[] = [
        { value: 'all', label: t.tabAll },
        { value: 'draft', label: strings.invoiceStatus.draft },
        { value: 'issued', label: strings.invoiceStatus.issued },
        { value: 'sent', label: strings.invoiceStatus.sent },
        { value: 'paid', label: strings.invoiceStatus.paid },
        { value: 'cancelled', label: strings.invoiceStatus.cancelled },
    ];

    // Correctif de précision (2026-12-25) : une preuve de paiement soumise par un client/employé
    // doit apparaître ici sans rechargement manuel — remplace la liste à chaque poll, jamais un
    // ajout en double (`only` ne renvoie que cette prop, Inertia la remplace intégralement).
    usePoll(15000, { only: ['invoices'] });

    function updateFilters(next: Partial<Props['filters']>) {
        router.get(
            index(),
            { ...filters, ...next },
            { preserveState: true, replace: true },
        );
    }

    return (
        <>
            <Head title={t.headTitle} />

            <div className="space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <Heading title={t.title} description={t.description} />
                    <Button asChild>
                        <Link href={create()}>
                            <Plus />
                            {t.addInvoice}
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
                            <SelectValue placeholder={t.customerPlaceholder} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">
                                {t.allCustomers}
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
                        placeholder={t.invoiceNumberPlaceholder}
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
                            {invoices.total}{' '}
                            {invoices.total === 1
                                ? t.invoiceCountSingular
                                : t.invoiceCountPlural}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="px-0">
                        {invoices.data.length === 0 && (
                            <p className="h-24 content-center text-center text-muted-foreground">
                                {t.noInvoicesYet}
                            </p>
                        )}

                        <div className="hidden xl:block">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="pl-6">
                                            {t.colNumber}
                                        </TableHead>
                                        <TableHead>{t.colCustomer}</TableHead>
                                        <TableHead>{t.colIssued}</TableHead>
                                        <TableHead>{t.colDue}</TableHead>
                                        <TableHead>{t.colTotal}</TableHead>
                                        <TableHead>{t.colPaid}</TableHead>
                                        <TableHead>{t.colBalanceDue}</TableHead>
                                        <TableHead>{t.colStatus}</TableHead>
                                        <TableHead className="pr-6 text-right">
                                            {t.colActions}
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
                                                    isOverdue={
                                                        invoice.is_overdue
                                                    }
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
                                                {t.colCustomer}
                                            </p>
                                            <p>
                                                {invoice.customer?.name ?? '—'}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">
                                                {t.colIssued}
                                            </p>
                                            <p>
                                                {formatDate(invoice.issue_date)}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">
                                                {t.colDue}
                                            </p>
                                            <p>
                                                {formatDate(invoice.due_date)}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">
                                                {t.colTotal}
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
                                                {t.colPaid}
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
                                                {t.colBalanceDue}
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
    breadcrumbs: [{ title: 'Invoices', href: index() }],
};
