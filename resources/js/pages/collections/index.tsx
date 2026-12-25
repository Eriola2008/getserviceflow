import { Head, router, usePoll } from '@inertiajs/react';
import { Banknote, Check } from 'lucide-react';
import { useState } from 'react';
import Heading from '@/components/heading';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { formatMoney } from '@/lib/currency';
import { formatCalendarDate } from '@/lib/datetime';
import { declare as declareCashReceived } from '@/routes/collections';

type CollectionInvoice = {
    id: number;
    invoice_number: string;
    customer_name: string | null;
    job_title: string | null;
    total_amount: string;
    currency: string;
    status: 'issued' | 'sent' | 'payment_pending_verification';
    status_label: string;
    due_date: string | null;
    can_declare: boolean;
};

type Props = {
    invoices: CollectionInvoice[];
};

const STATUS_VARIANT = {
    issued: 'warning',
    sent: 'warning',
    payment_pending_verification: 'info',
} as const;

/**
 * Correctif de précision (2026-12-25) : "Payments" de l'espace employé — uniquement les montants
 * en espèces à encaisser sur SES propres missions (`payment_collection_method = cash_to_employee`),
 * jamais les finances de l'organisation entière. Déclarer "espèces reçues" ne paie jamais
 * automatiquement : owner/manager valide toujours derrière (même flux que la preuve client).
 */
export default function CollectionsIndex({ invoices }: Props) {
    const [declaring, setDeclaring] = useState<CollectionInvoice | null>(null);
    const [amount, setAmount] = useState('');
    const [photo, setPhoto] = useState<File | null>(null);
    const [processing, setProcessing] = useState(false);

    usePoll(15000, { only: ['invoices'] });

    function openDeclare(invoice: CollectionInvoice) {
        setAmount(invoice.total_amount);
        setPhoto(null);
        setDeclaring(invoice);
    }

    function submitDeclare() {
        if (!declaring) return;

        setProcessing(true);
        router.post(
            declareCashReceived(declaring.id).url,
            { amount, photo },
            {
                forceFormData: true,
                preserveScroll: true,
                onFinish: () => {
                    setProcessing(false);
                    setDeclaring(null);
                    setAmount('');
                    setPhoto(null);
                },
            },
        );
    }

    return (
        <>
            <Head title="Payments to collect" />

            <div className="space-y-6">
                <Heading
                    title="Payments"
                    description="Cash amounts to collect on your own jobs"
                />

                <Card>
                    <CardContent className="p-0">
                        {invoices.length === 0 ? (
                            <div className="flex flex-col items-center gap-2 py-12 text-center text-muted-foreground">
                                <Banknote className="size-8" />
                                <p className="text-sm">
                                    Nothing to collect right now.
                                </p>
                            </div>
                        ) : (
                            <ul className="divide-y">
                                {invoices.map((invoice) => (
                                    <li
                                        key={invoice.id}
                                        className="flex flex-wrap items-center justify-between gap-3 p-4"
                                    >
                                        <div>
                                            <p className="font-medium">
                                                {invoice.customer_name} —{' '}
                                                {invoice.job_title ??
                                                    invoice.invoice_number}
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                {formatMoney(
                                                    invoice.total_amount,
                                                    invoice.currency,
                                                )}
                                                {invoice.due_date &&
                                                    ` — due ${formatCalendarDate(invoice.due_date)}`}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Badge
                                                variant={
                                                    STATUS_VARIANT[
                                                        invoice.status
                                                    ]
                                                }
                                            >
                                                {invoice.status_label}
                                            </Badge>
                                            {invoice.can_declare && (
                                                <Button
                                                    size="sm"
                                                    onClick={() =>
                                                        openDeclare(invoice)
                                                    }
                                                >
                                                    <Check />
                                                    Cash received
                                                </Button>
                                            )}
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </CardContent>
                </Card>
            </div>

            <Dialog
                open={declaring !== null}
                onOpenChange={(open) => !open && setDeclaring(null)}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Declare cash received</DialogTitle>
                        <DialogDescription>
                            A photo is optional for cash handed in person.
                            Owner/manager still has to validate before the
                            invoice is marked as paid.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div className="grid gap-2">
                            <Label htmlFor="amount">Amount received</Label>
                            <Input
                                id="amount"
                                type="number"
                                step="0.01"
                                min="0"
                                value={amount}
                                onChange={(event) =>
                                    setAmount(event.target.value)
                                }
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="photo">
                                Photo{' '}
                                <span className="text-muted-foreground">
                                    (optional)
                                </span>
                            </Label>
                            <Input
                                id="photo"
                                type="file"
                                accept="image/*"
                                onChange={(event) =>
                                    setPhoto(event.target.files?.[0] ?? null)
                                }
                            />
                        </div>
                    </div>
                    <DialogFooter className="gap-2">
                        <DialogClose asChild>
                            <Button variant="secondary" type="button">
                                Back
                            </Button>
                        </DialogClose>
                        <Button
                            disabled={processing || !amount}
                            onClick={submitDeclare}
                        >
                            {processing && <Spinner />}
                            Confirm
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
