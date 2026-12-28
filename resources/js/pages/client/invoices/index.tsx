import { Head, usePoll } from '@inertiajs/react';
import { Banknote, Download, Receipt } from 'lucide-react';
import { InvoiceStatusBadge } from '@/components/invoices/invoice-status-badge';
import {
    PaymentDetailsNote,
    type PaymentDetails,
} from '@/components/payment-details-note';
import { PaymentProofOneTap } from '@/components/payment-proof-one-tap';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useAppLanguage } from '@/lib/app-i18n';
import { formatCalendarDate } from '@/lib/datetime';
import { formatMoney } from '@/lib/currency';
import { pdf } from '@/routes/client/invoices';
import { store as storePaymentProof } from '@/routes/client/invoices/payment-proofs';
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
    payment_collection_method: 'cash_to_employee' | 'pay_directly' | null;
    employee_name: string | null;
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

export default function ClientInvoicesIndex({
    invoices,
    paymentDetails,
}: Props) {
    const { strings } = useAppLanguage();
    const t = strings.clientInvoices;

    // Correctif de précision (2026-12-25) : une facture nouvellement émise, ou un paiement
    // validé/refusé, doivent apparaître ici sans rechargement manuel.
    usePoll(15000, { only: ['invoices'] });

    return (
        <>
            <Head title={t.title} />

            <div className="space-y-6">
                <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                    {t.title}
                </h1>

                {invoices.length === 0 ? (
                    <Card className="rounded-2xl border-dashed border-border shadow-none">
                        <CardContent className="flex flex-col items-center gap-2 py-12 text-center">
                            <div className="flex size-14 items-center justify-center rounded-full bg-secondary">
                                <Receipt className="size-7 text-primary" />
                            </div>
                            <p className="font-bold text-foreground">
                                {t.noInvoicesYet}
                            </p>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="flex flex-col gap-3">
                        {invoices.map((invoice) => {
                            const overdue = isOverdue(invoice);
                            const unpaid =
                                invoice.status === 'issued' ||
                                invoice.status === 'sent';
                            const pendingVerification =
                                invoice.status ===
                                'payment_pending_verification';

                            return (
                                <Card
                                    key={invoice.id}
                                    className="rounded-2xl border-border shadow-sm"
                                >
                                    <CardContent className="space-y-3 p-4">
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <p className="font-semibold text-foreground">
                                                    {invoice.invoice_number}
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    {t.due}{' '}
                                                    {invoice.due_date
                                                        ? formatCalendarDate(
                                                              invoice.due_date,
                                                          )
                                                        : '—'}
                                                </p>
                                            </div>
                                            <InvoiceStatusBadge
                                                status={invoice.status}
                                                isOverdue={overdue}
                                            />
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-lg font-bold text-foreground">
                                                {formatMoney(
                                                    invoice.total_amount,
                                                    invoice.currency,
                                                )}
                                            </span>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                asChild
                                            >
                                                <a href={pdf(invoice.id).url}>
                                                    <Download />
                                                    {t.pdf}
                                                </a>
                                            </Button>
                                        </div>
                                        {pendingVerification && (
                                            <div className="rounded-lg bg-secondary/60 p-3 text-sm text-muted-foreground">
                                                {t.verifyingPayment}
                                            </div>
                                        )}
                                        {unpaid &&
                                            invoice.payment_collection_method ===
                                                'cash_to_employee' && (
                                                <div className="rounded-lg bg-secondary/60 p-3 text-sm">
                                                    <p className="flex items-center gap-1.5 font-medium text-foreground">
                                                        <Banknote className="size-4" />
                                                        {t.payOnSite}
                                                    </p>
                                                    <p className="mt-1 text-muted-foreground">
                                                        {invoice.employee_name
                                                            ? t.payEmployeeCash.replace(
                                                                  '{name}',
                                                                  invoice.employee_name,
                                                              )
                                                            : t.payTeamMemberCash}{' '}
                                                        {t.noActionNeeded}
                                                    </p>
                                                </div>
                                            )}
                                        {unpaid &&
                                            invoice.payment_collection_method !==
                                                'cash_to_employee' && (
                                                <div className="space-y-2">
                                                    <PaymentDetailsNote
                                                        details={paymentDetails}
                                                    />
                                                    {paymentDetails.hasActiveMethod ? (
                                                        <PaymentProofOneTap
                                                            details={
                                                                paymentDetails
                                                            }
                                                            action={
                                                                storePaymentProof(
                                                                    invoice.id,
                                                                ).url
                                                            }
                                                        />
                                                    ) : (
                                                        <p className="text-sm text-destructive">
                                                            {
                                                                strings
                                                                    .paymentDetails
                                                                    .notConfiguredYet
                                                            }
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
