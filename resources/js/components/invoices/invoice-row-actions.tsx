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
import { edit } from '@/routes/invoices';
import type { Invoice } from '@/types';

export function InvoiceRowActions({ invoice }: { invoice: Invoice }) {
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
                                    ? 'Modifier'
                                    : 'Voir'}
                            </span>
                        </Link>
                    </Button>
                </TooltipTrigger>
                <TooltipContent>
                    {invoice.status === 'draft'
                        ? 'Modifier cette facture'
                        : 'Voir cette facture'}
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
                                <span className="sr-only">Supprimer</span>
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>Supprimer ce brouillon</TooltipContent>
                    </Tooltip>

                    <Dialog
                        open={confirmDelete}
                        onOpenChange={setConfirmDelete}
                    >
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>
                                    Supprimer ce brouillon de facture ?
                                </DialogTitle>
                                <DialogDescription>
                                    Cette action est définitive. Seuls les
                                    brouillons peuvent être supprimés — une
                                    facture émise ne le pourra jamais.
                                </DialogDescription>
                            </DialogHeader>
                            <DialogFooter className="gap-2">
                                <DialogClose asChild>
                                    <Button variant="secondary" type="button">
                                        Retour
                                    </Button>
                                </DialogClose>
                                <Button
                                    variant="destructive"
                                    disabled={deleting}
                                    onClick={destroy}
                                    data-test={`confirm-delete-invoice-${invoice.id}`}
                                >
                                    {deleting && <Spinner />}
                                    Supprimer
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </>
            )}
        </div>
    );
}
