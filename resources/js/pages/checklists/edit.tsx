import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import ChecklistController from '@/actions/App/Http/Controllers/ChecklistController';
import { ChecklistStatusBadge } from '@/components/checklists/checklist-status-badge';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { useAppLanguage } from '@/lib/app-i18n';
import { index } from '@/routes/checklists';
import type { Checklist, ChecklistServiceOption } from '@/types';

type Props = {
    checklist: Checklist;
    services: ChecklistServiceOption[];
};

export default function ChecklistsEdit({ checklist, services }: Props) {
    const { strings } = useAppLanguage();
    const t = strings.checklistsEdit;
    const f = strings.checklistsForm;
    const form = useForm<{
        name: string;
        service_id: string;
        items: { label: string }[];
    }>({
        name: checklist.name,
        service_id: checklist.service_id ? String(checklist.service_id) : '',
        items:
            checklist.items.length > 0
                ? checklist.items.map((item) => ({ label: item.label }))
                : [{ label: '' }],
    });

    function addItem() {
        form.setData('items', [...form.data.items, { label: '' }]);
    }

    function removeItem(index: number) {
        form.setData(
            'items',
            form.data.items.filter((_, itemIndex) => itemIndex !== index),
        );
    }

    function moveItem(index: number, direction: -1 | 1) {
        const target = index + direction;

        if (target < 0 || target >= form.data.items.length) {
            return;
        }

        const items = [...form.data.items];
        [items[index], items[target]] = [items[target], items[index]];
        form.setData('items', items);
    }

    function updateLabel(index: number, label: string) {
        const items = [...form.data.items];
        items[index] = { label };
        form.setData('items', items);
    }

    function submit() {
        form.patch(ChecklistController.update.url(checklist.id), {
            preserveScroll: true,
        });
    }

    return (
        <>
            <Head
                title={`${strings.customersEdit.editHeadTitlePrefix}${checklist.name}`}
            />

            <div className="space-y-6">
                <div className="flex flex-wrap items-center gap-3">
                    <Heading
                        title={checklist.name}
                        description={t.editDescription}
                    />
                    <ChecklistStatusBadge isActive={checklist.is_active} />
                </div>

                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        submit();
                    }}
                    className="max-w-2xl space-y-6"
                >
                    <Card>
                        <CardHeader>
                            <CardTitle>{f.generalInfoTitle}</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-2">
                                <Label htmlFor="name">{f.nameLabel}</Label>
                                <Input
                                    id="name"
                                    required
                                    value={form.data.name}
                                    onChange={(event) =>
                                        form.setData('name', event.target.value)
                                    }
                                />
                                <InputError message={form.errors.name} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="service_id">
                                    {f.associatedServiceLabel}{' '}
                                    <span className="text-muted-foreground">
                                        ({strings.common.optional})
                                    </span>
                                </Label>
                                <Select
                                    value={form.data.service_id}
                                    onValueChange={(value) =>
                                        form.setData('service_id', value)
                                    }
                                >
                                    <SelectTrigger id="service_id">
                                        <SelectValue
                                            placeholder={f.genericPlaceholder}
                                        />
                                    </SelectTrigger>
                                    <SelectContent>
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
                                <InputError message={form.errors.service_id} />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>{f.controlItemsTitle}</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <p className="text-sm text-muted-foreground">
                                {t.editNotice}
                            </p>

                            {form.data.items.map((item, itemIndex) => (
                                <div
                                    key={itemIndex}
                                    className="flex items-center gap-2"
                                >
                                    <Input
                                        value={item.label}
                                        placeholder={`${f.itemPlaceholderPrefix}${itemIndex + 1}`}
                                        onChange={(event) =>
                                            updateLabel(
                                                itemIndex,
                                                event.target.value,
                                            )
                                        }
                                    />
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        disabled={itemIndex === 0}
                                        onClick={() => moveItem(itemIndex, -1)}
                                    >
                                        <ArrowUp />
                                        <span className="sr-only">
                                            {f.moveUp}
                                        </span>
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        disabled={
                                            itemIndex ===
                                            form.data.items.length - 1
                                        }
                                        onClick={() => moveItem(itemIndex, 1)}
                                    >
                                        <ArrowDown />
                                        <span className="sr-only">
                                            {f.moveDown}
                                        </span>
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        disabled={form.data.items.length === 1}
                                        onClick={() => removeItem(itemIndex)}
                                    >
                                        <Trash2 />
                                        <span className="sr-only">
                                            {f.remove}
                                        </span>
                                    </Button>
                                </div>
                            ))}
                            <InputError message={form.errors.items} />

                            <Button
                                type="button"
                                variant="outline"
                                onClick={addItem}
                            >
                                <Plus />
                                {f.addItem}
                            </Button>
                        </CardContent>
                    </Card>

                    <div className="flex items-center gap-4">
                        <Button type="submit" disabled={form.processing}>
                            {form.processing && <Spinner />}
                            {strings.common.save}
                        </Button>
                        <Button variant="ghost" type="button" asChild>
                            <Link href={index()}>{strings.common.cancel}</Link>
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}

ChecklistsEdit.layout = {
    breadcrumbs: [
        { title: 'Checklists', href: index() },
        { title: 'Edit', href: '#' },
    ],
};
