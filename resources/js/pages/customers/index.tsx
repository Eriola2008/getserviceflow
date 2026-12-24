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
import { formatOrgDate } from '@/lib/datetime';
import { create, index } from '@/routes/customers';
import type { Customer, Paginated } from '@/types';

type Props = {
    customers: Paginated<Customer>;
    filters: {
        status: string;
        search: string;
    };
};

const STATUS_TABS: { value: string; label: string }[] = [
    { value: 'active', label: 'Actifs' },
    { value: 'archived', label: 'Archivés' },
    { value: 'all', label: 'Tous' },
];

export default function CustomersIndex({ customers, filters }: Props) {
    const timezone = useOrganizationTimezone();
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
            <Head title="Clients" />

            <div className="space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <Heading
                        title="Clients"
                        description="Les clients de votre organisation"
                    />
                    <Button asChild>
                        <Link href={create()}>
                            <Plus />
                            Ajouter un client
                        </Link>
                    </Button>
                </div>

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
                            placeholder="Nom, e-mail, téléphone, numéro..."
                            className="pl-8"
                        />
                    </div>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>
                            {customers.total} client{customers.total === 1 ? '' : 's'}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="px-0">
                        <div className="hidden xl:block">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="pl-6">
                                            Client
                                        </TableHead>
                                        <TableHead>N°</TableHead>
                                        <TableHead>Téléphone</TableHead>
                                        <TableHead>E-mail</TableHead>
                                        <TableHead>Statut</TableHead>
                                        <TableHead>Créé le</TableHead>
                                        <TableHead className="pr-6 text-right">
                                            Actions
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
                                                    ? 'Aucun client ne correspond à votre recherche.'
                                                    : 'Aucun client pour le moment.'}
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
                                    ? 'Aucun client ne correspond à votre recherche.'
                                    : 'Aucun client pour le moment.'}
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
                                                N°
                                            </p>
                                            <p>{customer.customer_number}</p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">
                                                Téléphone
                                            </p>
                                            <p>{customer.phone ?? '—'}</p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">
                                                E-mail
                                            </p>
                                            <p className="truncate">
                                                {customer.email ?? '—'}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">
                                                Créé le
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
    breadcrumbs: [{ title: 'Clients', href: index() }],
};
