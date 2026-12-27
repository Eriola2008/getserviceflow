import { router } from '@inertiajs/react';
import { Ban, Pause, Play, XCircle } from 'lucide-react';
import { useState } from 'react';
import ContractController from '@/actions/App/Http/Controllers/ContractController';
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
import { useAppLanguage } from '@/lib/app-i18n';
import type { Contract } from '@/types';

type TransitionKey = 'pause' | 'resume' | 'end' | 'cancel';

export function ContractTransitionActions({
    contract,
}: {
    contract: Contract;
}) {
    const { strings } = useAppLanguage();
    const t = strings.contractTransitionActions;
    const TRANSITION_CONFIG: Record<
        TransitionKey,
        {
            label: string;
            icon: typeof Pause;
            action: (id: number) => string;
            confirmTitle: (title: string) => string;
            confirmDescription: string;
            variant: 'default' | 'destructive';
        }
    > = {
        pause: {
            label: t.pauseLabel,
            icon: Pause,
            action: (id) => ContractController.pause.url(id),
            confirmTitle: (title) =>
                `${t.pauseTitlePrefix}${title}${strings.common.questionSuffix}`,
            confirmDescription: t.pauseDescription,
            variant: 'default',
        },
        resume: {
            label: t.resumeLabel,
            icon: Play,
            action: (id) => ContractController.resume.url(id),
            confirmTitle: (title) =>
                `${t.resumeTitlePrefix}${title}${strings.common.questionSuffix}`,
            confirmDescription: t.resumeDescription,
            variant: 'default',
        },
        end: {
            label: t.endLabel,
            icon: Ban,
            action: (id) => ContractController.end.url(id),
            confirmTitle: (title) =>
                `${t.endTitlePrefix}${title}${strings.common.questionSuffix}`,
            confirmDescription: t.endDescription,
            variant: 'destructive',
        },
        cancel: {
            label: t.cancelLabel,
            icon: XCircle,
            action: (id) => ContractController.cancel.url(id),
            confirmTitle: (title) =>
                `${t.cancelTitlePrefix}${title}${strings.common.questionSuffix}`,
            confirmDescription: t.cancelDescription,
            variant: 'destructive',
        },
    };
    const [pending, setPending] = useState<TransitionKey | null>(null);
    const [processing, setProcessing] = useState(false);

    if (!contract.can.updateStatus) {
        return null;
    }

    const available: TransitionKey[] =
        contract.status === 'active'
            ? ['pause', 'end', 'cancel']
            : contract.status === 'paused'
              ? ['resume', 'end', 'cancel']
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
            TRANSITION_CONFIG[pending].action(contract.id),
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
                        data-test={`contract-${key}-${contract.id}`}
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
                                    {TRANSITION_CONFIG[pending].confirmTitle(
                                        contract.title,
                                    )}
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
                                        {strings.common.back}
                                    </Button>
                                </DialogClose>
                                <Button
                                    variant={TRANSITION_CONFIG[pending].variant}
                                    disabled={processing}
                                    onClick={confirm}
                                    data-test={`confirm-contract-${pending}-${contract.id}`}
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
