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
import type { Contract } from '@/types';

type TransitionKey = 'pause' | 'resume' | 'end' | 'cancel';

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
        label: 'Pause',
        icon: Pause,
        action: (id) => ContractController.pause.url(id),
        confirmTitle: (title) => `Pause ${title}?`,
        confirmDescription:
            'This contract will stop generating new jobs while paused. It can be resumed at any time.',
        variant: 'default',
    },
    resume: {
        label: 'Resume',
        icon: Play,
        action: (id) => ContractController.resume.url(id),
        confirmTitle: (title) => `Resume ${title}?`,
        confirmDescription: 'This contract becomes active again starting now.',
        variant: 'default',
    },
    end: {
        label: 'End',
        icon: Ban,
        action: (id) => ContractController.end.url(id),
        confirmTitle: (title) => `End ${title}?`,
        confirmDescription:
            'Normal, planned end of the contract. This status is final: it cannot be reactivated, a new contract must be created if the relationship resumes.',
        variant: 'destructive',
    },
    cancel: {
        label: 'Cancel',
        icon: XCircle,
        action: (id) => ContractController.cancel.url(id),
        confirmTitle: (title) => `Cancel ${title}?`,
        confirmDescription:
            'Early, unplanned termination of the contract. This status is final: it cannot be reactivated, a new contract must be created if the relationship resumes.',
        variant: 'destructive',
    },
};

export function ContractTransitionActions({
    contract,
}: {
    contract: Contract;
}) {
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
                                        Back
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
