import { Link, router } from '@inertiajs/react';
import { ArchiveRestore, Archive as ArchiveIcon, Pencil } from 'lucide-react';
import { useState } from 'react';
import CustomerController from '@/actions/App/Http/Controllers/CustomerController';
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
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { edit } from '@/routes/customers';
import type { Customer } from '@/types';

export function CustomerRowActions({ customer }: { customer: Customer }) {
    const [confirmToggle, setConfirmToggle] = useState(false);
    const [togglingStatus, setTogglingStatus] = useState(false);

    const canToggleStatus = customer.status === 'active' ? customer.can.archive : customer.can.restore;

    function confirmStatusToggle() {
        setTogglingStatus(true);

        const action = customer.status === 'active' ? CustomerController.archive : CustomerController.restore;

        router.post(
            action.url(customer.id),
            {},
            {
                preserveScroll: true,
                onFinish: () => {
                    setTogglingStatus(false);
                    setConfirmToggle(false);
                },
            },
        );
    }

    return (
        <div className="flex items-center justify-end gap-1">
            {customer.can.update && (
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon" asChild>
                            <Link href={edit(customer.id)}>
                                <Pencil />
                                <span className="sr-only">Modifier</span>
                            </Link>
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>Modifier ce client</TooltipContent>
                </Tooltip>
            )}

            {canToggleStatus && (
                <>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => setConfirmToggle(true)}
                                data-test={`toggle-status-${customer.id}`}
                            >
                                {customer.status === 'active' ? <ArchiveIcon /> : <ArchiveRestore />}
                                <span className="sr-only">
                                    {customer.status === 'active' ? 'Archiver' : 'Restaurer'}
                                </span>
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                            {customer.status === 'active' ? 'Archiver ce client' : 'Restaurer ce client'}
                        </TooltipContent>
                    </Tooltip>

                    <Dialog open={confirmToggle} onOpenChange={setConfirmToggle}>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>
                                    {customer.status === 'active'
                                        ? `Archiver ${customer.name} ?`
                                        : `Restaurer ${customer.name} ?`}
                                </DialogTitle>
                                <DialogDescription>
                                    {customer.status === 'active'
                                        ? 'Ce client sera déplacé vers les clients archivés. Vous pouvez le restaurer à tout moment — aucune donnée n’est perdue.'
                                        : 'Ce client redeviendra actif et visible dans la liste principale.'}
                                </DialogDescription>
                            </DialogHeader>
                            <DialogFooter className="gap-2">
                                <DialogClose asChild>
                                    <Button variant="secondary" type="button">
                                        Retour
                                    </Button>
                                </DialogClose>
                                <Button
                                    variant={customer.status === 'active' ? 'destructive' : 'default'}
                                    disabled={togglingStatus}
                                    onClick={confirmStatusToggle}
                                    data-test={`confirm-toggle-status-${customer.id}`}
                                >
                                    {togglingStatus && <Spinner />}
                                    {customer.status === 'active' ? 'Archiver' : 'Restaurer'}
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </>
            )}
        </div>
    );
}
