import { Form } from '@inertiajs/react';
import { RotateCcw, XCircle } from 'lucide-react';
import { useState } from 'react';
import OrganizationInvitationController from '@/actions/App/Http/Controllers/OrganizationInvitationController';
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
import type { OrganizationInvitation } from '@/types';

export function InvitationRowActions({
    invitation,
}: {
    invitation: OrganizationInvitation;
}) {
    const [confirmRevoke, setConfirmRevoke] = useState(false);

    if (invitation.status !== 'pending') {
        return <span className="text-sm text-muted-foreground">—</span>;
    }

    return (
        <div className="flex items-center justify-end gap-1">
            <Form
                {...OrganizationInvitationController.resend.form(invitation.id)}
                options={{ preserveScroll: true }}
            >
                {({ processing }) => (
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button
                                type="submit"
                                variant="ghost"
                                size="icon"
                                disabled={processing}
                                data-test={`resend-invitation-${invitation.id}`}
                            >
                                {processing ? <Spinner /> : <RotateCcw />}
                                <span className="sr-only">
                                    Renvoyer l'invitation
                                </span>
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>Renvoyer l'invitation</TooltipContent>
                    </Tooltip>
                )}
            </Form>

            <Tooltip>
                <TooltipTrigger asChild>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => setConfirmRevoke(true)}
                        data-test={`revoke-invitation-${invitation.id}`}
                    >
                        <XCircle />
                        <span className="sr-only">Annuler l'invitation</span>
                    </Button>
                </TooltipTrigger>
                <TooltipContent>Annuler l'invitation</TooltipContent>
            </Tooltip>

            <Dialog open={confirmRevoke} onOpenChange={setConfirmRevoke}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Annuler cette invitation ?</DialogTitle>
                        <DialogDescription>
                            L'invitation envoyée à {invitation.email} ne pourra
                            plus être acceptée. Vous pourrez en renvoyer une
                            nouvelle plus tard si besoin.
                        </DialogDescription>
                    </DialogHeader>

                    <Form
                        {...OrganizationInvitationController.destroy.form(
                            invitation.id,
                        )}
                        options={{ preserveScroll: true }}
                        onSuccess={() => setConfirmRevoke(false)}
                    >
                        {({ processing }) => (
                            <DialogFooter className="gap-2">
                                <DialogClose asChild>
                                    <Button variant="secondary" type="button">
                                        Retour
                                    </Button>
                                </DialogClose>
                                <Button
                                    variant="destructive"
                                    disabled={processing}
                                    data-test={`confirm-revoke-${invitation.id}`}
                                >
                                    {processing && <Spinner />}
                                    Annuler l'invitation
                                </Button>
                            </DialogFooter>
                        )}
                    </Form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
