import { Head, Link, useForm } from '@inertiajs/react';
import { Plus, Trash2 } from 'lucide-react';
import InvoiceController from '@/actions/App/Http/Controllers/InvoiceController';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { Textarea } from '@/components/ui/textarea';
import { formatMoney } from '@/lib/currency';
import { index } from '@/routes/invoices';
import type { InvoiceCustomerOption, InvoiceServiceOption } from '@/types';

type Props = {
    customers: InvoiceCustomerOption[];
    services: InvoiceServiceOption[];
    defaultCurrency: string | null;
};

type ItemForm = {
    service_id: string;
    description: string;
    quantity: string;
    unit_price: string;
    tax_rate: string;
};

const EMPTY_ITEM: ItemForm = {
    service_id: '',
    description: '',
    quantity: '1',
    unit_price: '',
    tax_rate: '',
};

function computeTotals(items: ItemForm[]): {
    subtotal: number;
    taxAmount: number;
    total: number;
} {
    let subtotal = 0;
    let taxAmount = 0;

    for (const item of items) {
        const lineTotal =
            (Number(item.quantity) || 0) * (Number(item.unit_price) || 0);
        subtotal += lineTotal;
        taxAmount += (lineTotal * (Number(item.tax_rate) || 0)) / 100;
    }

    return { subtotal, taxAmount, total: subtotal + taxAmount };
}

export default function InvoicesCreate({
    customers,
    services,
    defaultCurrency,
}: Props) {
    const form = useForm<{
        customer_id: string;
        due_date: string;
        currency: string;
        notes: string;
        items: ItemForm[];
    }>({
        customer_id: '',
        due_date: '',
        currency: defaultCurrency ?? 'EUR',
        notes: '',
        items: [{ ...EMPTY_ITEM }],
    });

    function addItem() {
        form.setData('items', [...form.data.items, { ...EMPTY_ITEM }]);
    }

    function removeItem(index: number) {
        form.setData(
            'items',
            form.data.items.filter((_, itemIndex) => itemIndex !== index),
        );
    }

    function updateItem(index: number, changes: Partial<ItemForm>) {
        const items = [...form.data.items];
        items[index] = { ...items[index], ...changes };
        form.setData('items', items);
    }

    function selectService(index: number, serviceId: string) {
        const service = services.find(
            (candidate) => String(candidate.id) === serviceId,
        );

        updateItem(index, {
            service_id: serviceId,
            description: service
                ? service.name
                : form.data.items[index].description,
            unit_price: service
                ? service.default_price
                : form.data.items[index].unit_price,
            tax_rate: service
                ? service.default_tax_rate
                : form.data.items[index].tax_rate,
        });
    }

    function submit() {
        form.post(InvoiceController.store.url(), { preserveScroll: true });
    }

    const totals = computeTotals(form.data.items);
    const currency = form.data.currency || 'EUR';

    return (
        <>
            <Head title="Ajouter une facture" />

            <div className="space-y-6">
                <Heading
                    title="Ajouter une facture"
                    description="Créez un brouillon de facture — le numéro final est attribué à l'émission"
                />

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
                        <CardContent className="space-y-4">
                            <div className="grid gap-2">
                                <Label htmlFor="customer_id">Client</Label>
                                <Select
                                    value={form.data.customer_id}
                                    onValueChange={(value) =>
                                        form.setData('customer_id', value)
                                    }
                                >
                                    <SelectTrigger id="customer_id">
                                        <SelectValue placeholder="Sélectionnez un client" />
                                    </SelectTrigger>
                                    <SelectContent>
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
                                <InputError message={form.errors.customer_id} />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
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
                                        value={form.data.due_date}
                                        onChange={(event) =>
                                            form.setData(
                                                'due_date',
                                                event.target.value,
                                            )
                                        }
                                    />
                                    <InputError
                                        message={form.errors.due_date}
                                    />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="currency">Devise</Label>
                                    <Input
                                        id="currency"
                                        required
                                        maxLength={3}
                                        className="uppercase"
                                        value={form.data.currency}
                                        onChange={(event) =>
                                            form.setData(
                                                'currency',
                                                event.target.value.toUpperCase(),
                                            )
                                        }
                                    />
                                    <InputError
                                        message={form.errors.currency}
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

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
                                    <div className="col-span-12 grid gap-1 sm:col-span-3">
                                        <Label className="text-xs text-muted-foreground">
                                            Service
                                        </Label>
                                        <Select
                                            value={item.service_id}
                                            onValueChange={(value) =>
                                                selectService(itemIndex, value)
                                            }
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Personnalisé" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {services.map((service) => (
                                                    <SelectItem
                                                        key={service.id}
                                                        value={String(
                                                            service.id,
                                                        )}
                                                    >
                                                        {service.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="col-span-12 grid gap-1 sm:col-span-3">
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
                                        <InputError
                                            message={
                                                form.errors[
                                                    `items.${itemIndex}.description`
                                                ]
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

                                    <div className="col-span-3 grid gap-1 sm:col-span-1">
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

                            <div className="ml-auto grid w-full max-w-xs gap-1 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">
                                        Sous-total
                                    </span>
                                    <span>
                                        {formatMoney(totals.subtotal, currency)}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">
                                        Taxe
                                    </span>
                                    <span>
                                        {formatMoney(totals.taxAmount, currency)}
                                    </span>
                                </div>
                                <div className="flex justify-between font-medium">
                                    <span>Total</span>
                                    <span>
                                        {formatMoney(totals.total, currency)}
                                    </span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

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

                    <div className="flex items-center gap-4">
                        <Button type="submit" disabled={form.processing}>
                            {form.processing && <Spinner />}
                            Créer la facture
                        </Button>
                        <Button variant="ghost" type="button" asChild>
                            <Link href={index()}>Annuler</Link>
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}

InvoicesCreate.layout = {
    breadcrumbs: [
        { title: 'Factures', href: index() },
        { title: 'Ajouter', href: '#' },
    ],
};
