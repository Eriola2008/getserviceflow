import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import ChecklistController from '@/actions/App/Http/Controllers/ChecklistController';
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
import { index } from '@/routes/checklists';
import type { ChecklistServiceOption } from '@/types';

type Props = {
    services: ChecklistServiceOption[];
};

export default function ChecklistsCreate({ services }: Props) {
    const form = useForm<{
        name: string;
        service_id: string;
        items: { label: string }[];
    }>({
        name: '',
        service_id: '',
        items: [{ label: '' }],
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
        form.post(ChecklistController.store.url(), { preserveScroll: true });
    }

    return (
        <>
            <Head title="Add a checklist" />

            <div className="space-y-6">
                <Heading
                    title="Add a checklist"
                    description="Create a reusable control checklist for your jobs"
                />

                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        submit();
                    }}
                    className="max-w-2xl space-y-6"
                >
                    <Card>
                        <CardHeader>
                            <CardTitle>General information</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-2">
                                <Label htmlFor="name">Name</Label>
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
                                    Associated service{' '}
                                    <span className="text-muted-foreground">
                                        (optional)
                                    </span>
                                </Label>
                                <Select
                                    value={form.data.service_id}
                                    onValueChange={(value) =>
                                        form.setData('service_id', value)
                                    }
                                >
                                    <SelectTrigger id="service_id">
                                        <SelectValue placeholder="Generic checklist, applicable to any service" />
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
                            <CardTitle>Control items</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {form.data.items.map((item, itemIndex) => (
                                <div
                                    key={itemIndex}
                                    className="flex items-center gap-2"
                                >
                                    <Input
                                        value={item.label}
                                        placeholder={`Item ${itemIndex + 1}`}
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
                                        <span className="sr-only">Move up</span>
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
                                            Move down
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
                                        <span className="sr-only">Remove</span>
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
                                Add an item
                            </Button>
                        </CardContent>
                    </Card>

                    <div className="flex items-center gap-4">
                        <Button type="submit" disabled={form.processing}>
                            {form.processing && <Spinner />}
                            Create checklist
                        </Button>
                        <Button variant="ghost" type="button" asChild>
                            <Link href={index()}>Cancel</Link>
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}

ChecklistsCreate.layout = {
    breadcrumbs: [
        { title: 'Checklists', href: index() },
        { title: 'Add', href: '#' },
    ],
};
