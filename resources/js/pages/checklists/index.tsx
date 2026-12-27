import { Head, Link, router } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { ChecklistRowActions } from '@/components/checklists/checklist-row-actions';
import { ChecklistStatusBadge } from '@/components/checklists/checklist-status-badge';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Pagination } from '@/components/ui/pagination';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useAppLanguage } from '@/lib/app-i18n';
import { create, index } from '@/routes/checklists';
import type { Checklist, Paginated } from '@/types';

type Props = {
    checklists: Paginated<Checklist>;
    filters: { status: string };
    can: {
        create: boolean;
    };
};

export default function ChecklistsIndex({ checklists, filters, can }: Props) {
    const { strings } = useAppLanguage();
    const t = strings.checklistsIndex;
    const STATUS_TABS: { value: string; label: string }[] = [
        { value: 'active', label: t.tabActive },
        { value: 'inactive', label: t.tabInactive },
        { value: 'all', label: t.tabAll },
    ];

    function changeStatus(status: string) {
        router.get(index(), { status }, { preserveState: true, replace: true });
    }

    return (
        <>
            <Head title={t.headTitle} />

            <div className="space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <Heading title={t.title} description={t.description} />
                    {can.create && (
                        <Button asChild>
                            <Link href={create()}>
                                <Plus />
                                {t.addChecklist}
                            </Link>
                        </Button>
                    )}
                </div>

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

                <Card>
                    <CardHeader>
                        <CardTitle>
                            {checklists.total}{' '}
                            {checklists.total === 1
                                ? t.checklistCountSingular
                                : t.checklistCountPlural}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="px-0">
                        {checklists.data.length === 0 && (
                            <p className="px-6 py-10 text-center text-sm text-muted-foreground">
                                {t.noChecklistsYet}
                            </p>
                        )}

                        {checklists.data.length > 0 && (
                            <div className="hidden xl:block">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead className="pl-6">
                                                {t.colName}
                                            </TableHead>
                                            <TableHead>
                                                {t.colAssociatedService}
                                            </TableHead>
                                            <TableHead>{t.colItems}</TableHead>
                                            <TableHead>
                                                {strings.common.status}
                                            </TableHead>
                                            <TableHead className="pr-6 text-right">
                                                {strings.common.actions}
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {checklists.data.map((checklist) => (
                                            <TableRow key={checklist.id}>
                                                <TableCell className="pl-6 font-medium">
                                                    {checklist.name}
                                                </TableCell>
                                                <TableCell className="text-muted-foreground">
                                                    {checklist.service?.name ??
                                                        t.generic}
                                                </TableCell>
                                                <TableCell className="text-muted-foreground">
                                                    {checklist.items_count ??
                                                        checklist.items.length}
                                                </TableCell>
                                                <TableCell>
                                                    <ChecklistStatusBadge
                                                        isActive={
                                                            checklist.is_active
                                                        }
                                                    />
                                                </TableCell>
                                                <TableCell className="pr-6">
                                                    <ChecklistRowActions
                                                        checklist={checklist}
                                                    />
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        )}

                        {checklists.data.length > 0 && (
                            <ul className="divide-y xl:hidden">
                                {checklists.data.map((checklist) => (
                                    <li
                                        key={checklist.id}
                                        className="space-y-3 px-4 py-4"
                                    >
                                        <div className="flex items-start justify-between gap-2">
                                            <div>
                                                <div className="font-medium">
                                                    {checklist.name}
                                                </div>
                                                <div className="text-sm text-muted-foreground">
                                                    {checklist.service?.name ??
                                                        t.generic}{' '}
                                                    ·{' '}
                                                    {checklist.items_count ??
                                                        checklist.items
                                                            .length}{' '}
                                                    {t.itemSuffix}
                                                </div>
                                            </div>
                                            <ChecklistStatusBadge
                                                isActive={checklist.is_active}
                                            />
                                        </div>
                                        <ChecklistRowActions
                                            checklist={checklist}
                                        />
                                    </li>
                                ))}
                            </ul>
                        )}
                    </CardContent>
                </Card>

                <Pagination links={checklists.links} />
            </div>
        </>
    );
}

ChecklistsIndex.layout = {
    breadcrumbs: [{ title: 'Checklists', href: index() }],
};
