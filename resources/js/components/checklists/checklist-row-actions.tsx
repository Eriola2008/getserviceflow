import { Link, router } from '@inertiajs/react';
import { Ban, CheckCircle2, Pencil } from 'lucide-react';
import { useState } from 'react';
import ChecklistController from '@/actions/App/Http/Controllers/ChecklistController';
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
import { edit } from '@/routes/checklists';
import type { Checklist } from '@/types';

export function ChecklistRowActions({ checklist }: { checklist: Checklist }) {
    const { strings } = useAppLanguage();
    const t = strings.checklistRowActions;
    const [confirmToggle, setConfirmToggle] = useState(false);
    const [togglingStatus, setTogglingStatus] = useState(false);

    const canToggleStatus = checklist.is_active
        ? checklist.can.deactivate
        : checklist.can.reactivate;

    function confirmStatusToggle() {
        setTogglingStatus(true);

        const action = checklist.is_active
            ? ChecklistController.deactivate
            : ChecklistController.reactivate;

        router.post(
            action.url(checklist.id),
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
            {checklist.can.update && (
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon" asChild>
                            <Link href={edit(checklist.id)}>
                                <Pencil />
                                <span className="sr-only">
                                    {strings.common.edit}
                                </span>
                            </Link>
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>{t.editTooltip}</TooltipContent>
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
                                data-test={`toggle-status-${checklist.id}`}
                            >
                                {checklist.is_active ? (
                                    <Ban />
                                ) : (
                                    <CheckCircle2 />
                                )}
                                <span className="sr-only">
                                    {checklist.is_active
                                        ? t.deactivateLabel
                                        : t.reactivateLabel}
                                </span>
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                            {checklist.is_active
                                ? t.deactivateTooltip
                                : t.reactivateTooltip}
                        </TooltipContent>
                    </Tooltip>

                    <Dialog
                        open={confirmToggle}
                        onOpenChange={setConfirmToggle}
                    >
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>
                                    {checklist.is_active
                                        ? `${t.deactivateTitlePrefix}${checklist.name}${strings.common.questionSuffix}`
                                        : `${t.reactivateTitlePrefix}${checklist.name}${strings.common.questionSuffix}`}
                                </DialogTitle>
                                <DialogDescription>
                                    {checklist.is_active
                                        ? t.deactivateDescription
                                        : t.reactivateDescription}
                                </DialogDescription>
                            </DialogHeader>
                            <DialogFooter className="gap-2">
                                <DialogClose asChild>
                                    <Button variant="secondary" type="button">
                                        {strings.common.back}
                                    </Button>
                                </DialogClose>
                                <Button
                                    variant={
                                        checklist.is_active
                                            ? 'destructive'
                                            : 'default'
                                    }
                                    disabled={togglingStatus}
                                    onClick={confirmStatusToggle}
                                    data-test={`confirm-toggle-status-${checklist.id}`}
                                >
                                    {togglingStatus && <Spinner />}
                                    {checklist.is_active
                                        ? t.deactivateLabel
                                        : t.reactivateLabel}
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </>
            )}
        </div>
    );
}
