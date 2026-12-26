import { Head, Link, router } from '@inertiajs/react';
import { Plus, Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ServiceRowActions } from '@/components/services/service-row-actions';
import { ServiceStatusBadge } from '@/components/services/service-status-badge';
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
import { formatMoney } from '@/lib/currency';
import { serviceIcon } from '@/lib/service-catalog';
import { create, index } from '@/routes/services';
import type { Paginated, Service } from '@/types';

function ServicePrice({ service }: { service: Service }) {
    return service.default_price ? (
        <>{formatMoney(service.default_price, service.currency)}</>
    ) : (
        <span className="text-muted-foreground/70">Not set</span>
    );
}

type Props = {
    services: Paginated<Service>;
    filters: {
        status: string;
        search: string;
        price_min: string | null;
        price_max: string | null;
    };
    can: {
        create: boolean;
    };
};

const STATUS_TABS: { value: string; label: string }[] = [
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' },
    { value: 'all', label: 'All' },
];

export default function ServicesIndex({ services, filters, can }: Props) {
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
            <Head title="Services" />

            <div className="space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <Heading
                        title="Services"
                        description="Your organization's service catalog"
                    />
                    {can.create && (
                        <Button asChild>
                            <Link href={create()}>
                                <Plus />
                                Add a service
                            </Link>
                        </Button>
                    )}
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
                            placeholder="Service name..."
                            className="pl-8"
                        />
                    </div>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>
                            {services.total} service
                            {services.total === 1 ? '' : 's'}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="px-0">
                        <div className="hidden xl:block">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="pl-6">
                                            Name
                                        </TableHead>
                                        <TableHead>Duration</TableHead>
                                        <TableHead>Price</TableHead>
                                        <TableHead>Tax</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="pr-6 text-right">
                                            Actions
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {services.data.length === 0 && (
                                        <TableRow>
                                            <TableCell
                                                colSpan={6}
                                                className="h-24 text-center text-muted-foreground"
                                            >
                                                {filters.search
                                                    ? 'No service matches your search.'
                                                    : 'No services yet.'}
                                            </TableCell>
                                        </TableRow>
                                    )}
                                    {services.data.map((service) => {
                                        const Icon = serviceIcon(service.icon);

                                        return (
                                            <TableRow key={service.id}>
                                                <TableCell className="pl-6 font-medium">
                                                    <span className="flex items-center gap-2">
                                                        <Icon className="size-4 text-muted-foreground" />
                                                        {service.name}
                                                    </span>
                                                </TableCell>
                                                <TableCell className="text-muted-foreground">
                                                    {
                                                        service.estimated_duration_minutes
                                                    }{' '}
                                                    min
                                                </TableCell>
                                                <TableCell className="text-muted-foreground">
                                                    <ServicePrice
                                                        service={service}
                                                    />
                                                </TableCell>
                                                <TableCell className="text-muted-foreground">
                                                    {service.default_tax_rate !==
                                                    null ? (
                                                        `${Number(service.default_tax_rate)} %`
                                                    ) : (
                                                        <span className="text-muted-foreground/70">
                                                            Not set
                                                        </span>
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    <ServiceStatusBadge
                                                        isActive={
                                                            service.is_active
                                                        }
                                                    />
                                                </TableCell>
                                                <TableCell className="pr-6">
                                                    <ServiceRowActions
                                                        service={service}
                                                    />
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        </div>

                        {services.data.length === 0 && (
                            <p className="p-4 text-center text-sm text-muted-foreground xl:hidden">
                                {filters.search
                                    ? 'No service matches your search.'
                                    : 'No services yet.'}
                            </p>
                        )}

                        <div className="flex flex-col gap-3 p-4 xl:hidden">
                            {services.data.map((service) => {
                                const Icon = serviceIcon(service.icon);

                                return (
                                    <div
                                        key={service.id}
                                        className="rounded-lg border bg-card p-4"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <p className="flex items-center gap-2 font-medium">
                                                <Icon className="size-4 text-muted-foreground" />
                                                {service.name}
                                            </p>
                                            <ServiceStatusBadge
                                                isActive={service.is_active}
                                            />
                                        </div>
                                        <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                                            <div>
                                                <p className="text-muted-foreground">
                                                    Duration
                                                </p>
                                                <p>
                                                    {
                                                        service.estimated_duration_minutes
                                                    }{' '}
                                                    min
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-muted-foreground">
                                                    Price
                                                </p>
                                                <p>
                                                    <ServicePrice
                                                        service={service}
                                                    />
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-muted-foreground">
                                                    Tax
                                                </p>
                                                <p>
                                                    {service.default_tax_rate !==
                                                    null
                                                        ? `${Number(service.default_tax_rate)} %`
                                                        : 'Not set'}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="mt-3 flex justify-end">
                                            <ServiceRowActions
                                                service={service}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </CardContent>
                </Card>

                <Pagination links={services.links} />
            </div>
        </>
    );
}

ServicesIndex.layout = {
    breadcrumbs: [{ title: 'Services', href: index() }],
};
