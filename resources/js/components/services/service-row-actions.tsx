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
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { edit } from '@/routes/services';
import type { Service } from '@/types';

export function ServiceRowActions({ service }: { service: Service }) {
    const [confirmToggle, setConfirmToggle] = useState(false);
    const [togglingStatus, setTogglingStatus] = useState(false);

    const canToggleStatus = service.is_active ? service.can.deactivate : service.can.reactivate;

    function confirmStatusToggle() {
        setTogglingStatus(true);

        const action = service.is_active ? ServiceController.deactivate : ServiceController.reactivate;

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
                                <span className="sr-only">Modifier</span>
                            </Link>
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>Modifier ce service</TooltipContent>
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
                                    {service.is_active ? 'Désactiver' : 'Réactiver'}
                                </span>
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                            {service.is_active ? 'Désactiver ce service' : 'Réactiver ce service'}
                        </TooltipContent>
                    </Tooltip>

                    <Dialog open={confirmToggle} onOpenChange={setConfirmToggle}>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>
                                    {service.is_active
                                        ? `Désactiver ${service.name} ?`
                                        : `Réactiver ${service.name} ?`}
                                </DialogTitle>
                                <DialogDescription>
                                    {service.is_active
                                        ? "Ce service n'apparaîtra plus dans les nouvelles réservations et ne pourra plus être affecté à un nouveau contrat. Les contrats existants qui l'utilisent ne sont pas affectés."
                                        : 'Ce service redevient sélectionnable pour un nouveau contrat.'}
                                </DialogDescription>
                            </DialogHeader>
                            <DialogFooter className="gap-2">
                                <DialogClose asChild>
                                    <Button variant="secondary" type="button">
                                        Retour
                                    </Button>
                                </DialogClose>
                                <Button
                                    variant={service.is_active ? 'destructive' : 'default'}
                                    disabled={togglingStatus}
                                    onClick={confirmStatusToggle}
                                    data-test={`confirm-toggle-status-${service.id}`}
                                >
                                    {togglingStatus && <Spinner />}
                                    {service.is_active ? 'Désactiver' : 'Réactiver'}
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </>
            )}
        </div>
    );
}
