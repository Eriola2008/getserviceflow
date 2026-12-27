import { Head, Link, router } from '@inertiajs/react';
import { Plus, Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { CustomerRowActions } from '@/components/customers/customer-row-actions';
import { CustomerStatusBadge } from '@/components/customers/customer-status-badge';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Pagination } from '@/components/ui/pagination';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useOrganizationTimezone } from '@/hooks/use-organization-timezone';
import { useAppLanguage } from '@/lib/app-i18n';
import { formatOrgDate } from '@/lib/datetime';
import {
    acceptJoinRequest,
    create,
    declineJoinRequest,
    index,
} from '@/routes/customers';
import type { Customer, Paginated } from '@/types';

type PendingJoinRequest = {
    id: number;
    name: string;
    email: string | null;
    customer_number: string;
    join_requested_at: string;
};

type Props = {
    customers: Paginated<Customer>;
    filters: {
        status: string;
        search: string;
    };
    pendingJoinRequests: PendingJoinRequest[];
};

export default function CustomersIndex({
    customers,
    filters,
    pendingJoinRequests,
}: Props) {
    const timezone = useOrganizationTimezone();
    const { strings } = useAppLanguage();
    const t = strings.customersIndex;
    const STATUS_TABS: { value: string; label: string }[] = [
        { value: 'active', label: t.tabActive },
        { value: 'archived', label: t.tabArchived },
        { value: 'all', label: t.tabAll },
    ];
    const [search, setSearch] = useState(filters.search);
    const isFirstRender = useRef(true);

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;

            return;
        }

        const timeout = setTimeout(() => {
            router.get(
                index(),
                { search, status: filters.status },
                { preserveState: true, replace: true },
            );
        }, 350);

        return () => clearTimeout(timeout);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search]);

    function changeStatus(status: string) {
        router.get(
            index(),
            { search, status },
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
                            {t.addCustomer}
                        </Link>
                    </Button>
                </div>

                {pendingJoinRequests.length > 0 && (
                    <Card className="border-primary/30 bg-primary/5">
                        <CardHeader>
                            <CardTitle>
                                {pendingJoinRequests.length}{' '}
                                {pendingJoinRequests.length === 1
                                    ? t.joinRequestWaitingSingular
                                    : t.joinRequestWaitingPlural}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-3">
                            {pendingJoinRequests.map((request) => (
                                <div
                                    key={request.id}
                                    className="flex flex-col gap-3 rounded-lg border bg-card p-4 sm:flex-row sm:items-center sm:justify-between"
                                >
                                    <div>
                                        <p className="font-medium">
                                            {request.name}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {request.email ?? '—'} ·{' '}
                                            {formatOrgDate(
                                                request.join_requested_at,
                                                timezone,
                                            )}
                                        </p>
                                    </div>
                                    <div className="flex gap-2">
                                        <Button
                                            size="sm"
                                            onClick={() =>
                                                router.post(
                                                    acceptJoinRequest(
                                                        request.id,
                                                    ),
                                                )
                                            }
                                        >
                                            {t.accept}
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() =>
                                                router.post(
                                                    declineJoinRequest(
                                                        request.id,
                                                    ),
                                                )
                                            }
                                        >
                                            {t.decline}
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="inline-flex gap-1 rounded-lg bg-muted p-1">
                        {STATUS_TABS.map((tab) => (
                            <button
                                key={tab.value}
                                type="button"
                                onClick={() => changeStatus(tab.value)}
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

                    <div className="relative w-full max-w-xs">
                        <Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder={t.searchPlaceholder}
                            className="pl-8"
                        />
                    </div>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>
                            {customers.total}{' '}
                            {customers.total === 1
                                ? t.customerCountSingular
                                : t.customerCountPlural}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="px-0">
                        <div className="hidden xl:block">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="pl-6">
                                            {t.colCustomer}
                                        </TableHead>
                                        <TableHead>{t.colNo}</TableHead>
                                        <TableHead>{t.colPhone}</TableHead>
                                        <TableHead>{t.colEmail}</TableHead>
                                        <TableHead>
                                            {strings.common.status}
                                        </TableHead>
                                        <TableHead>{t.colCreatedOn}</TableHead>
                                        <TableHead className="pr-6 text-right">
                                            {strings.common.actions}
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {customers.data.length === 0 && (
                                        <TableRow>
                                            <TableCell
                                                colSpan={7}
                                                className="h-24 text-center text-muted-foreground"
                                            >
                                                {filters.search
                                                    ? t.noCustomerMatch
                                                    : t.noCustomersYet}
                                            </TableCell>
                                        </TableRow>
                                    )}
                                    {customers.data.map((customer) => (
                                        <TableRow key={customer.id}>
                                            <TableCell className="pl-6 font-medium">
                                                {customer.name}
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {customer.customer_number}
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {customer.phone ?? '—'}
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {customer.email ?? '—'}
                                            </TableCell>
                                            <TableCell>
                                                <CustomerStatusBadge
                                                    status={customer.status}
                                                />
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {formatOrgDate(
                                                    customer.created_at,
                                                    timezone,
                                                )}
                                            </TableCell>
                                            <TableCell className="pr-6">
                                                <CustomerRowActions
                                                    customer={customer}
                                                />
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>

                        {customers.data.length === 0 && (
                            <p className="p-4 text-center text-sm text-muted-foreground xl:hidden">
                                {filters.search
                                    ? t.noCustomerMatch
                                    : t.noCustomersYet}
                            </p>
                        )}

                        <div className="flex flex-col gap-3 p-4 xl:hidden">
                            {customers.data.map((customer) => (
                                <div
                                    key={customer.id}
                                    className="rounded-lg border bg-card p-4"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <p className="font-medium">
                                            {customer.name}
                                        </p>
                                        <CustomerStatusBadge
                                            status={customer.status}
                                        />
                                    </div>
                                    <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                                        <div>
                                            <p className="text-muted-foreground">
                                                {t.colNo}
                                            </p>
                                            <p>{customer.customer_number}</p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">
                                                {t.colPhone}
                                            </p>
                                            <p>{customer.phone ?? '—'}</p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">
                                                {t.colEmail}
                                            </p>
                                            <p className="truncate">
                                                {customer.email ?? '—'}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">
                                                {t.colCreatedOn}
                                            </p>
                                            <p>
                                                {formatOrgDate(
                                                    customer.created_at,
                                                    timezone,
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="mt-3 flex justify-end">
                                        <CustomerRowActions
                                            customer={customer}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                <Pagination links={customers.links} />
            </div>
        </>
    );
}

CustomersIndex.layout = {
    breadcrumbs: [{ title: 'Customers', href: index() }],
};
