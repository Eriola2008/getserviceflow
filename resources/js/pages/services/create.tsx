import { Head, Link, useForm } from '@inertiajs/react';
import ServiceController from '@/actions/App/Http/Controllers/ServiceController';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { index } from '@/routes/services';

type Props = {
    defaultCurrency: string | null;
};

export default function ServicesCreate({ defaultCurrency }: Props) {
    const form = useForm({
        name: '',
        description: '',
        default_price: '',
        default_tax_rate: '',
        currency: defaultCurrency ?? 'EUR',
        estimated_duration_minutes: '',
        is_active: true,
    });

    function submit() {
        form.post(ServiceController.store.url(), { preserveScroll: true });
    }

    return (
        <>
            <Head title="Ajouter un service" />

            <div className="space-y-6">
                <Heading
                    title="Ajouter un service"
                    description="Ajouter un service à votre catalogue"
                />

                <Card className="max-w-xl">
                    <CardContent>
                        <form
                            onSubmit={(event) => {
                                event.preventDefault();
                                submit();
                            }}
                            className="space-y-6"
                        >
                            <div className="grid gap-2">
                                <Label htmlFor="name">Nom</Label>
                                <Input
                                    id="name"
                                    required
                                    autoFocus
                                    value={form.data.name}
                                    onChange={(event) => form.setData('name', event.target.value)}
                                />
                                <InputError message={form.errors.name} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="description">
                                    Description{' '}
                                    <span className="text-muted-foreground">(facultatif)</span>
                                </Label>
                                <Textarea
                                    id="description"
                                    value={form.data.description}
                                    onChange={(event) =>
                                        form.setData('description', event.target.value)
                                    }
                                />
                                <InputError message={form.errors.description} />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="default_price">Prix par défaut</Label>
                                    <Input
                                        id="default_price"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        required
                                        value={form.data.default_price}
                                        onChange={(event) =>
                                            form.setData('default_price', event.target.value)
                                        }
                                    />
                                    <InputError message={form.errors.default_price} />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="currency">Devise</Label>
                                    <Input
                                        id="currency"
                                        required
                                        maxLength={3}
                                        className="uppercase"
                                        value={form.data.currency}
                                        onChange={(event) =>
                                            form.setData(
                                                'currency',
                                                event.target.value.toUpperCase(),
                                            )
                                        }
                                    />
                                    <InputError message={form.errors.currency} />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="default_tax_rate">Taux de taxe (%)</Label>
                                    <Input
                                        id="default_tax_rate"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        max="100"
                                        required
                                        value={form.data.default_tax_rate}
                                        onChange={(event) =>
                                            form.setData('default_tax_rate', event.target.value)
                                        }
                                    />
                                    <InputError message={form.errors.default_tax_rate} />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="estimated_duration_minutes">
                                        Durée estimée (minutes)
                                    </Label>
                                    <Input
                                        id="estimated_duration_minutes"
                                        type="number"
                                        step="1"
                                        min="1"
                                        required
                                        value={form.data.estimated_duration_minutes}
                                        onChange={(event) =>
                                            form.setData(
                                                'estimated_duration_minutes',
                                                event.target.value,
                                            )
                                        }
                                    />
                                    <InputError
                                        message={form.errors.estimated_duration_minutes}
                                    />
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                <Checkbox
                                    id="is_active"
                                    checked={form.data.is_active}
                                    onCheckedChange={(checked) =>
                                        form.setData('is_active', checked === true)
                                    }
                                />
                                <Label htmlFor="is_active">Actif dès sa création</Label>
                            </div>

                            <div className="flex items-center gap-4">
                                <Button type="submit" disabled={form.processing}>
                                    {form.processing && <Spinner />}
                                    Créer le service
                                </Button>
                                <Button variant="ghost" type="button" asChild>
                                    <Link href={index()}>Annuler</Link>
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

ServicesCreate.layout = {
    breadcrumbs: [
        { title: 'Services', href: index() },
        { title: 'Ajouter', href: '#' },
    ],
};
