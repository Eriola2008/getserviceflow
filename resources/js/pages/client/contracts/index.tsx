import { Head, router } from '@inertiajs/react';
import { CheckCircle2, FileText } from 'lucide-react';
import { useState } from 'react';
import { ContractStatusBadge } from '@/components/contracts/contract-status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import { formatCalendarDate } from '@/lib/datetime';
import { formatMoney } from '@/lib/currency';
import { sign } from '@/routes/client/contracts';
import type { ContractStatusValue } from '@/types';

type ClientContract = {
    id: number;
    title: string;
    service_name: string | null;
    unit_price: string;
    currency: string;
    status: ContractStatusValue;
    status_label: string;
    start_date: string;
    end_date: string | null;
    signed_at: string | null;
};

type Props = {
    contracts: ClientContract[];
};

export default function ClientContractsIndex({ contracts }: Props) {
    const [signingId, setSigningId] = useState<number | null>(null);

    function handleSign(contractId: number) {
        setSigningId(contractId);
        router.post(sign(contractId).url, {}, { preserveScroll: true, onFinish: () => setSigningId(null) });
    }

    return (
        <>
            <Head title="Contracts" />

            <div className="space-y-6">
                <h1 className="text-2xl font-semibold tracking-tight">Contracts</h1>

                {contracts.length === 0 ? (
                    <Card>
                        <CardContent className="flex flex-col items-center gap-2 py-12 text-center">
                            <FileText className="size-10 text-muted-foreground" />
                            <p className="font-medium">No contracts yet</p>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="flex flex-col gap-3">
                        {contracts.map((contract) => (
                            <Card key={contract.id}>
                                <CardContent className="space-y-3 p-4">
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <p className="font-medium">{contract.title}</p>
                                            <p className="text-sm text-muted-foreground">
                                                {contract.service_name}
                                            </p>
                                        </div>
                                        <ContractStatusBadge status={contract.status} />
                                    </div>
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="font-medium">
                                            {formatMoney(contract.unit_price, contract.currency)}
                                        </span>
                                        <span className="text-muted-foreground">
                                            {formatCalendarDate(contract.start_date)} —{' '}
                                            {contract.end_date
                                                ? formatCalendarDate(contract.end_date)
                                                : 'ongoing'}
                                        </span>
                                    </div>

                                    {contract.signed_at ? (
                                        <p className="flex items-center gap-1.5 text-sm text-success">
                                            <CheckCircle2 className="size-4" />
                                            Accepted {formatCalendarDate(contract.signed_at)}
                                        </p>
                                    ) : contract.status === 'active' ? (
                                        <Button
                                            size="sm"
                                            disabled={signingId === contract.id}
                                            onClick={() => handleSign(contract.id)}
                                        >
                                            {signingId === contract.id && <Spinner />}
                                            Sign
                                        </Button>
                                    ) : null}
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}
