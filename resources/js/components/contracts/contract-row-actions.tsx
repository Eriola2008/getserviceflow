import { Link } from '@inertiajs/react';
import { Pencil } from 'lucide-react';
import { ContractTransitionActions } from '@/components/contracts/contract-transition-actions';
import { Button } from '@/components/ui/button';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { edit } from '@/routes/contracts';
import type { Contract } from '@/types';

export function ContractRowActions({ contract }: { contract: Contract }) {
    return (
        <div className="flex flex-wrap items-center justify-end gap-2">
            <ContractTransitionActions contract={contract} />

            {contract.can.update && (
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon" asChild>
                            <Link href={edit(contract.id)}>
                                <Pencil />
                                <span className="sr-only">Edit</span>
                            </Link>
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>Edit this contract</TooltipContent>
                </Tooltip>
            )}
        </div>
    );
}
