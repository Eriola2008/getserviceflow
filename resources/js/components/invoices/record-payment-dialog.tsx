import { useForm } from '@inertiajs/react';
import { CircleDollarSign } from 'lucide-react';
import { useState } from 'react';
import InvoiceController from '@/actions/App/Http/Controllers/InvoiceController';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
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
import { Textarea } from '@/components/ui/textarea';
import type { Invoice, PaymentMethodValue } from '@/types';

const PAYMENT_METHOD_LABELS: Record<PaymentMethodValue, string> = {
    cash: 'Espèces',
    bank_transfer: 'Virement bancaire',
    cheque: 'Chèque',
    mobile_money: 'Mobile Money',
    other: 'Autre',
};

export function RecordPaymentDialog({ invoice }: { invoice: Invoice }) {
    const [open, setOpen] = useState(false);

    const form = useForm<{
        amount: string;
        payment_method: PaymentMethodValue;
        paid_at: string;
        payment_reference: string;
        notes: string;
    }>({
        amount: invoice.balance_due,
        payment_method: 'bank_transfer',
        paid_at: new Date().toISOString().slice(0, 10),
        payment_reference: '',
        notes: '',
    });

    if (!invoice.can.recordPayment) {
        return null;
    }

    function submit() {
        form.post(InvoiceController.recordPayment.url(invoice.id), {
            preserveScroll: true,
            onSuccess: () => {
                setOpen(false);
                form.reset();
            },
        });
    }

    return (
        <Dialog
            open={open}
            onOpenChange={(next) => {
                setOpen(next);

                if (next) {
                    form.setData('amount', invoice.balance_due);
                }
            }}
        >
            <DialogTrigger asChild>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    data-test={`record-payment-${invoice.id}`}
                >
                    <CircleDollarSign />
                    Enregistrer un paiement
                </Button>
            </DialogTrigger>
            <DialogContent>
                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        submit();
                    }}
                    className="space-y-4"
                >
                    <DialogHeader>
                        <DialogTitle>Enregistrer un paiement</DialogTitle>
                        <DialogDescription>
                            Solde restant dû : {invoice.balance_due}{' '}
                            {invoice.currency}
                        </DialogDescription>
                    </DialogHeader>

                    <div className="grid gap-2">
                        <Label htmlFor="amount">Montant</Label>
                        <Input
                            id="amount"
                            type="number"
                            step="0.01"
                            min="0.01"
                            required
                            value={form.data.amount}
                            onChange={(event) =>
                                form.setData('amount', event.target.value)
                            }
                        />
                        <InputError message={form.errors.amount} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="payment_method">
                            Méthode de paiement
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
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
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
                        <InputError message={form.errors.payment_method} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="paid_at">Date du paiement</Label>
                        <Input
                            id="paid_at"
                            type="date"
                            required
                            max={new Date().toISOString().slice(0, 10)}
                            value={form.data.paid_at}
                            onChange={(event) =>
                                form.setData('paid_at', event.target.value)
                            }
                        />
                        <InputError message={form.errors.paid_at} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="payment_reference">
                            Référence{' '}
                            <span className="text-muted-foreground">
                                (facultatif)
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
                        <InputError message={form.errors.payment_reference} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="notes">
                            Note{' '}
                            <span className="text-muted-foreground">
                                (facultatif)
                            </span>
                        </Label>
                        <Textarea
                            id="notes"
                            value={form.data.notes}
                            onChange={(event) =>
                                form.setData('notes', event.target.value)
                            }
                        />
                        <InputError message={form.errors.notes} />
                    </div>

                    <DialogFooter className="gap-2">
                        <Button type="submit" disabled={form.processing}>
                            {form.processing && <Spinner />}
                            Enregistrer
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
