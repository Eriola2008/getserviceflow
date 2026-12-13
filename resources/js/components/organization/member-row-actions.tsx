import { router } from '@inertiajs/react';
import { Power, PowerOff } from 'lucide-react';
import { useState } from 'react';
import OrganizationMemberController from '@/actions/App/Http/Controllers/OrganizationMemberController';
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import type { OrganizationMember, OrganizationRoleValue } from '@/types';

export function MemberRowActions({ member }: { member: OrganizationMember }) {
    const [updatingRole, setUpdatingRole] = useState(false);
    const [confirmToggle, setConfirmToggle] = useState(false);
    const [togglingStatus, setTogglingStatus] = useState(false);

    function submitRoleChange(role: string) {
        if (role === member.role) {
            return;
        }

        setUpdatingRole(true);

        router.patch(
            OrganizationMemberController.updateRole.url(member.id),
            { role: role as OrganizationRoleValue },
            {
                preserveScroll: true,
                onFinish: () => setUpdatingRole(false),
            },
        );
    }

    function confirmStatusToggle() {
        setTogglingStatus(true);

        const action =
            member.status === 'active'
                ? OrganizationMemberController.deactivate
                : OrganizationMemberController.reactivate;

        router.post(
            action.url(member.id),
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

    const canToggleStatus =
        member.status === 'active'
            ? member.can.deactivate
            : member.can.reactivate;

    if (!member.can.update_role && !canToggleStatus) {
        return <span className="text-sm text-muted-foreground">—</span>;
    }

    return (
        <div className="flex items-center justify-end gap-2">
            {member.can.update_role && (
                <Select
                    value={member.role === 'owner' ? undefined : member.role}
                    onValueChange={submitRoleChange}
                    disabled={updatingRole}
                >
                    <SelectTrigger size="sm" className="w-[115px]">
                        <SelectValue placeholder="Propriétaire" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="manager">Manager</SelectItem>
                        <SelectItem value="employee">Employé</SelectItem>
                    </SelectContent>
                </Select>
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
                                data-test={`toggle-status-${member.id}`}
                            >
                                {member.status === 'active' ? (
                                    <PowerOff />
                                ) : (
                                    <Power />
                                )}
                                <span className="sr-only">
                                    {member.status === 'active'
                                        ? 'Désactiver'
                                        : 'Réactiver'}
                                </span>
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                            {member.status === 'active'
                                ? 'Désactiver ce collaborateur'
                                : 'Réactiver ce collaborateur'}
                        </TooltipContent>
                    </Tooltip>

                    <Dialog
                        open={confirmToggle}
                        onOpenChange={setConfirmToggle}
                    >
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>
                                    {member.status === 'active'
                                        ? `Désactiver ${member.user.name} ?`
                                        : `Réactiver ${member.user.name} ?`}
                                </DialogTitle>
                                <DialogDescription>
                                    {member.status === 'active'
                                        ? "Ce collaborateur perdra immédiatement l'accès aux ressources de l'organisation, jusqu'à sa réactivation."
                                        : "Ce collaborateur retrouvera l'accès aux ressources de l'organisation."}
                                </DialogDescription>
                            </DialogHeader>
                            <DialogFooter className="gap-2">
                                <DialogClose asChild>
                                    <Button variant="secondary" type="button">
                                        Retour
                                    </Button>
                                </DialogClose>
                                <Button
                                    variant={
                                        member.status === 'active'
                                            ? 'destructive'
                                            : 'default'
                                    }
                                    disabled={togglingStatus}
                                    onClick={confirmStatusToggle}
                                    data-test={`confirm-toggle-status-${member.id}`}
                                >
                                    {togglingStatus && <Spinner />}
                                    {member.status === 'active'
                                        ? 'Désactiver'
                                        : 'Réactiver'}
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </>
            )}
        </div>
    );
}
