import { Head, Link, router } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { ContractRowActions } from '@/components/contracts/contract-row-actions';
import { ContractStatusBadge } from '@/components/contracts/contract-status-badge';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Pagination } from '@/components/ui/pagination';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useAppLanguage } from '@/lib/app-i18n';
import { formatCalendarDate } from '@/lib/datetime';
import { formatMoney } from '@/lib/currency';
import { create, index } from '@/routes/contracts';
import type {
    Contract,
    ContractCustomerOption,
    ContractFrequencyValue,
    ContractServiceOption,
    Paginated,
} from '@/types';

type Props = {
    contracts: Paginated<Contract>;
    customers: ContractCustomerOption[];
    services: ContractServiceOption[];
    filters: {
        status: string;
        customer_id: string | number | null;
        service_id: string | number | null;
        frequency: string;
    };
};

function formatDate(value: string | null): string {
    return value ? formatCalendarDate(value) : '—';
}

export default function ContractsIndex({
    contracts,
    customers,
    services,
    filters,
}: Props) {
    const { strings } = useAppLanguage();
    const t = strings.contractsIndex;
    const FREQUENCY_LABELS: Record<ContractFrequencyValue, string> =
        strings.contractFrequency;
    const STATUS_TABS: { value: string; label: string }[] = [
        { value: 'all', label: t.tabAll },
        { value: 'active', label: t.tabActive },
        { value: 'paused', label: t.tabPaused },
        { value: 'ended', label: t.tabEnded },
        { value: 'cancelled', label: t.tabCancelled },
    ];

    function updateFilters(next: Partial<Props['filters']>) {
        router.get(
            index(),
            { ...filters, ...next },
            { preserveState: true, replace: true },
        );
    }

    return (
        <>
            <Head title={t.headTitle} />

            <div className="space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <Heading title={t.title} description={t.description} />
                    <Button asChild>
                        <Link href={create()}>
                            <Plus />
                            {t.addContract}
                        </Link>
                    </Button>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                    <div className="inline-flex flex-wrap gap-1 rounded-lg bg-muted p-1">
                        {STATUS_TABS.map((tab) => (
                            <button
                                key={tab.value}
                                type="button"
                                onClick={() =>
                                    updateFilters({ status: tab.value })
                                }
                                className={
                                    filters.status === tab.value
                                        ? 'rounded-md bg-card px-3.5 py-1.5 text-sm shadow-xs'
                                        : 'rounded-md px-3.5 py-1.5 text-sm text-muted-foreground hover:bg-accent'
                                }
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    <Select
                        value={
                            filters.customer_id
                                ? String(filters.customer_id)
                                : 'all'
                        }
                        onValueChange={(value) =>
                            updateFilters({
                                customer_id: value === 'all' ? null : value,
                            })
                        }
                    >
                        <SelectTrigger className="w-48">
                            <SelectValue placeholder={t.customerPlaceholder} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">
                                {t.allCustomers}
                            </SelectItem>
                            {customers.map((customer) => (
                                <SelectItem
                                    key={customer.id}
                                    value={String(customer.id)}
                                >
                                    {customer.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Select
                        value={
                            filters.service_id
                                ? String(filters.service_id)
                                : 'all'
                        }
                        onValueChange={(value) =>
                            updateFilters({
                                service_id: value === 'all' ? null : value,
                            })
                        }
                    >
                        <SelectTrigger className="w-48">
                            <SelectValue placeholder={t.servicePlaceholder} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">{t.allServices}</SelectItem>
                            {services.map((service) => (
                                <SelectItem
                                    key={service.id}
                                    value={String(service.id)}
                                >
                                    {service.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Select
                        value={filters.frequency || 'all'}
                        onValueChange={(value) =>
                            updateFilters({
                                frequency: value === 'all' ? '' : value,
                            })
                        }
                    >
                        <SelectTrigger className="w-48">
                            <SelectValue placeholder={t.frequencyPlaceholder} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">
                                {t.allFrequencies}
                            </SelectItem>
                            {(
                                Object.keys(
                                    FREQUENCY_LABELS,
                                ) as ContractFrequencyValue[]
                            ).map((value) => (
                                <SelectItem key={value} value={value}>
                                    {FREQUENCY_LABELS[value]}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>
                            {contracts.total}{' '}
                            {contracts.total === 1
                                ? t.contractCountSingular
                                : t.contractCountPlural}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="px-0">
                        {contracts.data.length === 0 && (
                            <p className="h-24 content-center text-center text-muted-foreground">
                                {t.noContractsYet}
                            </p>
                        )}

                        <div className="hidden xl:block">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="pl-6">
                                            {t.colCustomer}
                                        </TableHead>
                                        <TableHead>{t.colService}</TableHead>
                                        <TableHead>{t.colTitle}</TableHead>
                                        <TableHead>{t.colPrice}</TableHead>
                                        <TableHead>{t.colFrequency}</TableHead>
                                        <TableHead>
                                            {strings.common.status}
                                        </TableHead>
                                        <TableHead>{t.colStart}</TableHead>
                                        <TableHead>{t.colEnd}</TableHead>
                                        <TableHead className="pr-6 text-right">
                                            {strings.common.actions}
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {contracts.data.map((contract) => (
                                        <TableRow key={contract.id}>
                                            <TableCell className="pl-6 font-medium">
                                                {contract.customer?.name ?? '—'}
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {contract.service?.name ?? '—'}
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {contract.title}
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {formatMoney(
                                                    contract.unit_price,
                                                    contract.currency,
                                                )}
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {contract.active_schedule
                                                    ? FREQUENCY_LABELS[
                                                          contract
                                                              .active_schedule
                                                              .frequency
                                                      ]
                                                    : '—'}
                                            </TableCell>
                                            <TableCell>
                                                <ContractStatusBadge
                                                    status={contract.status}
                                                />
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {formatDate(
                                                    contract.start_date,
                                                )}
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {formatDate(contract.end_date)}
                                            </TableCell>
                                            <TableCell className="pr-6">
                                                <ContractRowActions
                                                    contract={contract}
                                                />
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>

                        <div className="flex flex-col gap-3 p-4 xl:hidden">
                            {contracts.data.map((contract) => (
                                <div
                                    key={contract.id}
                                    className="rounded-lg border bg-card p-4"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <p className="font-medium">
                                            {contract.customer?.name ?? '—'}
                                        </p>
                                        <ContractStatusBadge
                                            status={contract.status}
                                        />
                                    </div>

                                    <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                                        <div>
                                            <p className="text-muted-foreground">
                                                {t.colService}
                                            </p>
                                            <p>
                                                {contract.service?.name ?? '—'}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">
                                                {t.colTitle}
                                            </p>
                                            <p>{contract.title}</p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">
                                                {t.colPrice}
                                            </p>
                                            <p>
                                                {formatMoney(
                                                    contract.unit_price,
                                                    contract.currency,
                                                )}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">
                                                {t.colFrequency}
                                            </p>
                                            <p>
                                                {contract.active_schedule
                                                    ? FREQUENCY_LABELS[
                                                          contract
                                                              .active_schedule
                                                              .frequency
                                                      ]
                                                    : '—'}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">
                                                {t.colStart}
                                            </p>
                                            <p>
                                                {formatDate(
                                                    contract.start_date,
                                                )}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">
                                                {t.colEnd}
                                            </p>
                                            <p>
                                                {formatDate(contract.end_date)}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mt-3 flex justify-end">
                                        <ContractRowActions
                                            contract={contract}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                <Pagination links={contracts.links} />
            </div>
        </>
    );
}

ContractsIndex.layout = {
    breadcrumbs: [{ title: 'Contracts', href: index() }],
};
