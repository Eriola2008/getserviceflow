import { Link } from '@inertiajs/react';
import { Pencil } from 'lucide-react';
import { ContractTransitionActions } from '@/components/contracts/contract-transition-actions';
import { Button } from '@/components/ui/button';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { useAppLanguage } from '@/lib/app-i18n';
import { edit } from '@/routes/contracts';
import type { Contract } from '@/types';

export function ContractRowActions({ contract }: { contract: Contract }) {
    const { strings } = useAppLanguage();

    return (
        <div className="flex flex-wrap items-center justify-end gap-2">
            <ContractTransitionActions contract={contract} />

            {contract.can.update && (
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon" asChild>
                            <Link href={edit(contract.id)}>
                                <Pencil />
                                <span className="sr-only">
                                    {strings.common.edit}
                                </span>
                            </Link>
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                        {strings.contractsIndex.editTooltip}
                    </TooltipContent>
                </Tooltip>
            )}
        </div>
    );
}
