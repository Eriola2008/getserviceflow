import { Head, Link, useForm } from '@inertiajs/react';
import { Plus, Trash2 } from 'lucide-react';
import InvoiceController from '@/actions/App/Http/Controllers/InvoiceController';
import { InvoiceStatusBadge } from '@/components/invoices/invoice-status-badge';
import { InvoiceTransitionActions } from '@/components/invoices/invoice-transition-actions';
import { RecordPaymentDialog } from '@/components/invoices/record-payment-dialog';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { useOrganizationTimezone } from '@/hooks/use-organization-timezone';
import { formatMoney } from '@/lib/currency';
import { formatCalendarDate, formatOrgDate } from '@/lib/datetime';
import { index } from '@/routes/invoices';
import type { Invoice, PaymentMethodValue } from '@/types';

type Props = {
    invoice: Invoice;
};

const PAYMENT_METHOD_LABELS: Record<PaymentMethodValue, string> = {
    cash: 'Espèces',
    bank_transfer: 'Virement bancaire',
    cheque: 'Chèque',
    mobile_money: 'Mobile Money',
    other: 'Autre',
};

type ItemForm = {
    description: string;
    quantity: string;
    unit_price: string;
    tax_rate: string;
};

const EMPTY_ITEM: ItemForm = {
    description: '',
    quantity: '1',
    unit_price: '',
    tax_rate: '',
};

function formatDueDate(value: string | null): string {
    return value ? formatCalendarDate(value) : '—';
}

export default function InvoicesEdit({ invoice }: Props) {
    const timezone = useOrganizationTimezone();
    const isDraft = invoice.status === 'draft';

    const form = useForm<{
        due_date: string;
        currency: string;
        notes: string;
        items: ItemForm[];
    }>({
        due_date: invoice.due_date ? invoice.due_date.slice(0, 10) : '',
        currency: invoice.currency,
        notes: invoice.notes ?? '',
        items: (invoice.items ?? []).map((item) => ({
            description: item.description,
            quantity: item.quantity,
            unit_price: item.unit_price,
            tax_rate: item.tax_rate,
        })),
    });

    function addItem() {
        form.setData('items', [...form.data.items, { ...EMPTY_ITEM }]);
    }

    function removeItem(itemIndex: number) {
        form.setData(
            'items',
            form.data.items.filter((_, index) => index !== itemIndex),
        );
    }

    function updateItem(itemIndex: number, changes: Partial<ItemForm>) {
        const items = [...form.data.items];
        items[itemIndex] = { ...items[itemIndex], ...changes };
        form.setData('items', items);
    }

    function submit() {
        form.patch(InvoiceController.update.url(invoice.id), {
            preserveScroll: true,
        });
    }

    return (
        <>
            <Head title={invoice.invoice_number ?? 'Brouillon de facture'} />

            <div className="space-y-6">
                <div className="flex flex-wrap items-center gap-3">
                    <Heading
                        title={invoice.invoice_number ?? 'Brouillon de facture'}
                        description={invoice.customer?.name ?? ''}
                    />
                    <InvoiceStatusBadge
                        status={invoice.status}
                        isOverdue={invoice.is_overdue}
                    />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <InvoiceTransitionActions invoice={invoice} />
                    <RecordPaymentDialog invoice={invoice} />
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Totaux</CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                        <div>
                            <p className="text-sm text-muted-foreground">
                                Total
                            </p>
                            <p className="text-lg font-medium">
                                {formatMoney(
                                    invoice.total_amount,
                                    invoice.currency,
                                )}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">
                                Payé
                            </p>
                            <p className="text-lg font-medium">
                                {formatMoney(
                                    invoice.amount_paid,
                                    invoice.currency,
                                )}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">
                                Solde dû
                            </p>
                            <p className="text-lg font-medium">
                                {formatMoney(
                                    invoice.balance_due,
                                    invoice.currency,
                                )}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">
                                Date d'échéance
                            </p>
                            <p className="text-lg font-medium">
                                {formatDueDate(invoice.due_date)}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                {!isDraft && (
                    <p className="text-sm text-muted-foreground">
                        Cette facture a été émise : ses lignes et montants
                        sont figés et conservés pour l'historique. Seuls les
                        changements de statut et l'enregistrement de
                        paiements restent possibles.
                    </p>
                )}

                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        submit();
                    }}
                    className="max-w-3xl space-y-6"
                >
                    <Card>
                        <CardHeader>
                            <CardTitle>Informations générales</CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="due_date">
                                    Date d'échéance{' '}
                                    <span className="text-muted-foreground">
                                        (facultatif)
                                    </span>
                                </Label>
                                <Input
                                    id="due_date"
                                    type="date"
                                    disabled={!isDraft}
                                    value={form.data.due_date}
                                    onChange={(event) =>
                                        form.setData(
                                            'due_date',
                                            event.target.value,
                                        )
                                    }
                                />
                                <InputError message={form.errors.due_date} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="currency">Devise</Label>
                                <Input
                                    id="currency"
                                    required
                                    maxLength={3}
                                    disabled={!isDraft}
                                    className="uppercase"
                                    value={form.data.currency}
                                    onChange={(event) =>
                                        form.setData(
                                            'currency',
                                            event.target.value.toUpperCase(),
                                        )
                                    }
                                />
                                <InputError message={form.errors.currency} />
                            </div>
                        </CardContent>
                    </Card>

                    {isDraft && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Lignes de facturation</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {form.data.items.map((item, itemIndex) => (
                                    <div
                                        key={itemIndex}
                                        className="grid grid-cols-12 items-start gap-2 border-b pb-4 last:border-b-0 last:pb-0"
                                    >
                                        <div className="col-span-12 grid gap-1 sm:col-span-5">
                                            <Label className="text-xs text-muted-foreground">
                                                Description
                                            </Label>
                                            <Input
                                                required
                                                value={item.description}
                                                onChange={(event) =>
                                                    updateItem(itemIndex, {
                                                        description:
                                                            event.target.value,
                                                    })
                                                }
                                            />
                                        </div>

                                        <div className="col-span-4 grid gap-1 sm:col-span-2">
                                            <Label className="text-xs text-muted-foreground">
                                                Qté
                                            </Label>
                                            <Input
                                                type="number"
                                                step="0.01"
                                                min="0.01"
                                                required
                                                value={item.quantity}
                                                onChange={(event) =>
                                                    updateItem(itemIndex, {
                                                        quantity:
                                                            event.target.value,
                                                    })
                                                }
                                            />
                                        </div>

                                        <div className="col-span-4 grid gap-1 sm:col-span-2">
                                            <Label className="text-xs text-muted-foreground">
                                                Prix unitaire
                                            </Label>
                                            <Input
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                required
                                                value={item.unit_price}
                                                onChange={(event) =>
                                                    updateItem(itemIndex, {
                                                        unit_price:
                                                            event.target.value,
                                                    })
                                                }
                                            />
                                        </div>

                                        <div className="col-span-3 grid gap-1 sm:col-span-2">
                                            <Label className="text-xs text-muted-foreground">
                                                Taxe %
                                            </Label>
                                            <Input
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                max="100"
                                                required
                                                value={item.tax_rate}
                                                onChange={(event) =>
                                                    updateItem(itemIndex, {
                                                        tax_rate:
                                                            event.target.value,
                                                    })
                                                }
                                            />
                                        </div>

                                        <div className="col-span-1 flex items-end justify-end">
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                disabled={
                                                    form.data.items.length === 1
                                                }
                                                onClick={() =>
                                                    removeItem(itemIndex)
                                                }
                                            >
                                                <Trash2 />
                                                <span className="sr-only">
                                                    Retirer
                                                </span>
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                                <InputError message={form.errors.items} />

                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={addItem}
                                >
                                    <Plus />
                                    Ajouter une ligne
                                </Button>
                            </CardContent>
                        </Card>
                    )}

                    <Card>
                        <CardHeader>
                            <CardTitle>Notes</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid gap-2">
                                <Label htmlFor="notes">
                                    Notes{' '}
                                    <span className="text-muted-foreground">
                                        (facultatif)
                                    </span>
                                </Label>
                                <Textarea
                                    id="notes"
                                    disabled={!isDraft}
                                    value={form.data.notes}
                                    onChange={(event) =>
                                        form.setData(
                                            'notes',
                                            event.target.value,
                                        )
                                    }
                                />
                                <InputError message={form.errors.notes} />
                            </div>
                        </CardContent>
                    </Card>

                    {isDraft && (
                        <div className="flex items-center gap-4">
                            <Button type="submit" disabled={form.processing}>
                                {form.processing && <Spinner />}
                                Enregistrer
                            </Button>
                            <Button variant="ghost" type="button" asChild>
                                <Link href={index()}>Annuler</Link>
                            </Button>
                        </div>
                    )}
                </form>

                <Card>
                    <CardHeader>
                        <CardTitle>Historique des paiements</CardTitle>
                    </CardHeader>
                    <CardContent className="px-0">
                        {(invoice.payments ?? []).length === 0 && (
                            <p className="h-20 content-center text-center text-muted-foreground">
                                Aucun paiement enregistré pour le moment.
                            </p>
                        )}

                        <div className="hidden xl:block">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="pl-6">Date</TableHead>
                                        <TableHead>Montant</TableHead>
                                        <TableHead>Méthode</TableHead>
                                        <TableHead>Référence</TableHead>
                                        <TableHead className="pr-6">
                                            Enregistré par
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {(invoice.payments ?? []).map((payment) => (
                                        <TableRow key={payment.id}>
                                            <TableCell className="pl-6 text-muted-foreground">
                                                {formatOrgDate(
                                                    payment.paid_at,
                                                    timezone,
                                                )}
                                            </TableCell>
                                            <TableCell className="font-medium">
                                                {formatMoney(
                                                    payment.amount,
                                                    payment.currency,
                                                )}
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {
                                                    PAYMENT_METHOD_LABELS[
                                                        payment.payment_method
                                                    ]
                                                }
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {payment.payment_reference ?? '—'}
                                            </TableCell>
                                            <TableCell className="pr-6 text-muted-foreground">
                                                {payment.received_by?.name ?? '—'}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>

                        <div className="flex flex-col gap-3 p-4 xl:hidden">
                            {(invoice.payments ?? []).map((payment) => (
                                <div
                                    key={payment.id}
                                    className="rounded-lg border bg-card p-4"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <p className="font-medium">
                                            {formatMoney(
                                                payment.amount,
                                                payment.currency,
                                            )}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {formatOrgDate(
                                                payment.paid_at,
                                                timezone,
                                            )}
                                        </p>
                                    </div>
                                    <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                                        <div>
                                            <p className="text-muted-foreground">
                                                Méthode
                                            </p>
                                            <p>
                                                {
                                                    PAYMENT_METHOD_LABELS[
                                                        payment.payment_method
                                                    ]
                                                }
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">
                                                Référence
                                            </p>
                                            <p>
                                                {payment.payment_reference ??
                                                    '—'}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">
                                                Enregistré par
                                            </p>
                                            <p>
                                                {payment.received_by?.name ??
                                                    '—'}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

InvoicesEdit.layout = {
    breadcrumbs: [
        { title: 'Factures', href: index() },
        { title: 'Détail', href: '#' },
    ],
};
