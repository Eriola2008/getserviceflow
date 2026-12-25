import { Link, router } from '@inertiajs/react';
import { Ban, CheckCircle2, Pencil } from 'lucide-react';
import { useState } from 'react';
import ServiceController from '@/actions/App/Http/Controllers/ServiceController';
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
import { edit } from '@/routes/services';
import type { Service } from '@/types';

export function ServiceRowActions({ service }: { service: Service }) {
    const [confirmToggle, setConfirmToggle] = useState(false);
    const [togglingStatus, setTogglingStatus] = useState(false);

    const canToggleStatus = service.is_active
        ? service.can.deactivate
        : service.can.reactivate;

    function confirmStatusToggle() {
        setTogglingStatus(true);

        const action = service.is_active
            ? ServiceController.deactivate
            : ServiceController.reactivate;

        router.post(
            action.url(service.id),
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
            {service.can.update && (
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon" asChild>
                            <Link href={edit(service.id)}>
                                <Pencil />
                                <span className="sr-only">Edit</span>
                            </Link>
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>Edit this service</TooltipContent>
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
                                data-test={`toggle-status-${service.id}`}
                            >
                                {service.is_active ? <Ban /> : <CheckCircle2 />}
                                <span className="sr-only">
                                    {service.is_active
                                        ? 'Deactivate'
                                        : 'Reactivate'}
                                </span>
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                            {service.is_active
                                ? 'Deactivate this service'
                                : 'Reactivate this service'}
                        </TooltipContent>
                    </Tooltip>

                    <Dialog
                        open={confirmToggle}
                        onOpenChange={setConfirmToggle}
                    >
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>
                                    {service.is_active
                                        ? `Deactivate ${service.name}?`
                                        : `Reactivate ${service.name}?`}
                                </DialogTitle>
                                <DialogDescription>
                                    {service.is_active
                                        ? "This service will no longer appear in new bookings and can't be assigned to a new contract. Existing contracts that use it are not affected."
                                        : 'This service will become selectable for a new contract again.'}
                                </DialogDescription>
                            </DialogHeader>
                            <DialogFooter className="gap-2">
                                <DialogClose asChild>
                                    <Button variant="secondary" type="button">
                                        Back
                                    </Button>
                                </DialogClose>
                                <Button
                                    variant={
                                        service.is_active
                                            ? 'destructive'
                                            : 'default'
                                    }
                                    disabled={togglingStatus}
                                    onClick={confirmStatusToggle}
                                    data-test={`confirm-toggle-status-${service.id}`}
                                >
                                    {togglingStatus && <Spinner />}
                                    {service.is_active
                                        ? 'Deactivate'
                                        : 'Reactivate'}
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </>
            )}
        </div>
    );
}
