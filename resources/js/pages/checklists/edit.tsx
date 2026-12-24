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
import { index } from '@/routes/checklists';
import type { Checklist, ChecklistServiceOption } from '@/types';

type Props = {
    checklist: Checklist;
    services: ChecklistServiceOption[];
};

export default function ChecklistsEdit({ checklist, services }: Props) {
    const form = useForm<{
        name: string;
        service_id: string;
        items: { label: string }[];
    }>({
        name: checklist.name,
        service_id: checklist.service_id ? String(checklist.service_id) : '',
        items: checklist.items.length > 0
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
        form.patch(ChecklistController.update.url(checklist.id), { preserveScroll: true });
    }

    return (
        <>
            <Head title={`Modifier ${checklist.name}`} />

            <div className="space-y-6">
                <div className="flex flex-wrap items-center gap-3">
                    <Heading title={checklist.name} description="Modifier cette checklist" />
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
                            <CardTitle>Informations générales</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-2">
                                <Label htmlFor="name">Nom</Label>
                                <Input
                                    id="name"
                                    required
                                    value={form.data.name}
                                    onChange={(event) => form.setData('name', event.target.value)}
                                />
                                <InputError message={form.errors.name} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="service_id">
                                    Service associé{' '}
                                    <span className="text-muted-foreground">(facultatif)</span>
                                </Label>
                                <Select
                                    value={form.data.service_id}
                                    onValueChange={(value) => form.setData('service_id', value)}
                                >
                                    <SelectTrigger id="service_id">
                                        <SelectValue placeholder="Checklist générique, applicable à tout service" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {services.map((service) => (
                                            <SelectItem key={service.id} value={String(service.id)}>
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
                            <CardTitle>Éléments de contrôle</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <p className="text-sm text-muted-foreground">
                                Modifier ces éléments n'affecte jamais les rapports déjà soumis :
                                ils conservent une copie figée de la checklist telle qu'elle était
                                au moment de la soumission.
                            </p>

                            {form.data.items.map((item, itemIndex) => (
                                <div key={itemIndex} className="flex items-center gap-2">
                                    <Input
                                        value={item.label}
                                        placeholder={`Élément ${itemIndex + 1}`}
                                        onChange={(event) => updateLabel(itemIndex, event.target.value)}
                                    />
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        disabled={itemIndex === 0}
                                        onClick={() => moveItem(itemIndex, -1)}
                                    >
                                        <ArrowUp />
                                        <span className="sr-only">Monter</span>
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        disabled={itemIndex === form.data.items.length - 1}
                                        onClick={() => moveItem(itemIndex, 1)}
                                    >
                                        <ArrowDown />
                                        <span className="sr-only">Descendre</span>
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        disabled={form.data.items.length === 1}
                                        onClick={() => removeItem(itemIndex)}
                                    >
                                        <Trash2 />
                                        <span className="sr-only">Supprimer</span>
                                    </Button>
                                </div>
                            ))}
                            <InputError message={form.errors.items} />

                            <Button type="button" variant="outline" onClick={addItem}>
                                <Plus />
                                Ajouter un élément
                            </Button>
                        </CardContent>
                    </Card>

                    <div className="flex items-center gap-4">
                        <Button type="submit" disabled={form.processing}>
                            {form.processing && <Spinner />}
                            Enregistrer
                        </Button>
                        <Button variant="ghost" type="button" asChild>
                            <Link href={index()}>Annuler</Link>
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
        { title: 'Modifier', href: '#' },
    ],
};
