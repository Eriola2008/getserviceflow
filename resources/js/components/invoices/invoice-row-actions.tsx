import { Link, router } from '@inertiajs/react';
import { Pencil, Trash2 } from 'lucide-react';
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
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { useAppLanguage } from '@/lib/app-i18n';
import { edit } from '@/routes/invoices';
import type { Invoice } from '@/types';

export function InvoiceRowActions({ invoice }: { invoice: Invoice }) {
    const { strings } = useAppLanguage();
    const t = strings.invoiceRowActions;
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [deleting, setDeleting] = useState(false);

    function destroy() {
        setDeleting(true);

        router.delete(InvoiceController.destroy.url(invoice.id), {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setConfirmDelete(false);
            },
        });
    }

    return (
        <div className="flex items-center justify-end gap-1">
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" asChild>
                        <Link href={edit(invoice.id)}>
                            <Pencil />
                            <span className="sr-only">
                                {invoice.status === 'draft'
                                    ? t.editSr
                                    : t.viewSr}
                            </span>
                        </Link>
                    </Button>
                </TooltipTrigger>
                <TooltipContent>
                    {invoice.status === 'draft' ? t.editTooltip : t.viewTooltip}
                </TooltipContent>
            </Tooltip>

            {invoice.can.delete && (
                <>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => setConfirmDelete(true)}
                                data-test={`delete-invoice-${invoice.id}`}
                            >
                                <Trash2 />
                                <span className="sr-only">{t.deleteSr}</span>
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>{t.deleteTooltip}</TooltipContent>
                    </Tooltip>

                    <Dialog
                        open={confirmDelete}
                        onOpenChange={setConfirmDelete}
                    >
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>{t.deleteTitle}</DialogTitle>
                                <DialogDescription>
                                    {t.deleteDescription}
                                </DialogDescription>
                            </DialogHeader>
                            <DialogFooter className="gap-2">
                                <DialogClose asChild>
                                    <Button variant="secondary" type="button">
                                        {strings.transitionActions.back}
                                    </Button>
                                </DialogClose>
                                <Button
                                    variant="destructive"
                                    disabled={deleting}
                                    onClick={destroy}
                                    data-test={`confirm-delete-invoice-${invoice.id}`}
                                >
                                    {deleting && <Spinner />}
                                    {strings.common.delete}
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </>
            )}
        </div>
    );
}
