import { Head } from '@inertiajs/react';
import { ContractStatusBadge } from '@/components/contracts/contract-status-badge';
import Heading from '@/components/heading';
import { Card, CardContent } from '@/components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { formatCalendarDate } from '@/lib/datetime';
import { formatMoney } from '@/lib/currency';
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
};

type Props = {
    contracts: ClientContract[];
};

export default function ClientContractsIndex({ contracts }: Props) {
    return (
        <>
            <Head title="Contrats" />

            <div className="space-y-6">
                <Heading title="Contrats" description="Vos contrats avec nous" />

                <Card>
                    <CardContent className="overflow-x-auto p-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Titre</TableHead>
                                    <TableHead>Service</TableHead>
                                    <TableHead>Prix</TableHead>
                                    <TableHead>Période</TableHead>
                                    <TableHead>Statut</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {contracts.length === 0 && (
                                    <TableRow>
                                        <TableCell
                                            colSpan={5}
                                            className="py-8 text-center text-muted-foreground"
                                        >
                                            Aucun contrat pour le moment.
                                        </TableCell>
                                    </TableRow>
                                )}
                                {contracts.map((contract) => (
                                    <TableRow key={contract.id}>
                                        <TableCell>{contract.title}</TableCell>
                                        <TableCell>{contract.service_name ?? '—'}</TableCell>
                                        <TableCell>
                                            {formatMoney(contract.unit_price, contract.currency)}
                                        </TableCell>
                                        <TableCell>
                                            {formatCalendarDate(contract.start_date)} —{' '}
                                            {contract.end_date
                                                ? formatCalendarDate(contract.end_date)
                                                : 'en cours'}
                                        </TableCell>
                                        <TableCell>
                                            <ContractStatusBadge status={contract.status} />
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}
