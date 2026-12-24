import { router } from '@inertiajs/react';
import { Ban, Send, XCircle } from 'lucide-react';
import { useState } from 'react';
import InvoiceController from '@/actions/App/Http/Controllers/InvoiceController';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';
import type { Invoice } from '@/types';

type TransitionKey = 'issue' | 'send' | 'cancel';

const TRANSITION_CONFIG: Record<
    TransitionKey,
    {
        label: string;
        icon: typeof Send;
        action: (id: number) => string;
        confirmTitle: string;
        confirmDescription: string;
        variant: 'default' | 'destructive';
    }
> = {
    issue: {
        label: 'Issue',
        icon: Ban,
        action: (id) => InvoiceController.issue.url(id),
        confirmTitle: 'Issue this invoice?',
        confirmDescription:
            'It will be assigned a final number, appear in the customer\'s portal, and the customer will be notified immediately. It can no longer be edited after this — this action is irreversible.',
        variant: 'default',
    },
    send: {
        label: 'Mark as sent',
        icon: Send,
        action: (id) => InvoiceController.send.url(id),
        confirmTitle: 'Mark this invoice as sent?',
        confirmDescription:
            'The customer was already notified when the invoice was issued — this only records that you also sent it through another channel (e.g. a printed or emailed copy).',
        variant: 'default',
    },
    cancel: {
        label: 'Cancel',
        icon: XCircle,
        action: (id) => InvoiceController.cancel.url(id),
        confirmTitle: 'Cancel this invoice?',
        confirmDescription:
            'This status is final: it cannot be reactivated, and a new invoice would need to be created if needed.',
        variant: 'destructive',
    },
};

export function InvoiceTransitionActions({ invoice }: { invoice: Invoice }) {
    const [pending, setPending] = useState<TransitionKey | null>(null);
    const [processing, setProcessing] = useState(false);

    if (!invoice.can.updateStatus) {
        return null;
    }

    const available: TransitionKey[] =
        invoice.status === 'draft'
            ? ['issue', 'cancel']
            : invoice.status === 'issued'
              ? ['send', 'cancel']
              : invoice.status === 'sent'
                ? ['cancel']
                : [];

    if (available.length === 0) {
        return null;
    }

    function confirm() {
        if (!pending) {
            return;
        }

        setProcessing(true);

        router.post(
            TRANSITION_CONFIG[pending].action(invoice.id),
            {},
            {
                preserveScroll: true,
                onFinish: () => {
                    setProcessing(false);
                    setPending(null);
                },
            },
        );
    }

    return (
        <div className="flex flex-wrap items-center gap-2">
            {available.map((key) => {
                const config = TRANSITION_CONFIG[key];
                const Icon = config.icon;

                return (
                    <Button
                        key={key}
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setPending(key)}
                        data-test={`invoice-${key}-${invoice.id}`}
                    >
                        <Icon />
                        {config.label}
                    </Button>
                );
            })}

            <Dialog
                open={pending !== null}
                onOpenChange={(open) => !open && setPending(null)}
            >
                <DialogContent>
                    {pending && (
                        <>
                            <DialogHeader>
                                <DialogTitle>
                                    {TRANSITION_CONFIG[pending].confirmTitle}
                                </DialogTitle>
                                <DialogDescription>
                                    {
                                        TRANSITION_CONFIG[pending]
                                            .confirmDescription
                                    }
                                </DialogDescription>
                            </DialogHeader>
                            <DialogFooter className="gap-2">
                                <DialogClose asChild>
                                    <Button variant="secondary" type="button">
                                        Back
                                    </Button>
                                </DialogClose>
                                <Button
                                    variant={TRANSITION_CONFIG[pending].variant}
                                    disabled={processing}
                                    onClick={confirm}
                                    data-test={`confirm-invoice-${pending}-${invoice.id}`}
                                >
                                    {processing && <Spinner />}
                                    {TRANSITION_CONFIG[pending].label}
                                </Button>
                            </DialogFooter>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
