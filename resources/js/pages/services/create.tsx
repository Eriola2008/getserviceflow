import { Head, Link, useForm } from '@inertiajs/react';
import ServiceController from '@/actions/App/Http/Controllers/ServiceController';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { index } from '@/routes/services';
import type { ServiceCustomerOption, ServiceVisibilityValue } from '@/types';

type Props = {
    defaultCurrency: string | null;
    customers: ServiceCustomerOption[];
};

export default function ServicesCreate({ defaultCurrency, customers }: Props) {
    const form = useForm<{
        name: string;
        description: string;
        default_price: string;
        default_tax_rate: string;
        currency: string;
        estimated_duration_minutes: string;
        is_active: boolean;
        visibility: ServiceVisibilityValue;
        customer_ids: number[];
    }>({
        name: '',
        description: '',
        default_price: '',
        default_tax_rate: '',
        currency: defaultCurrency ?? 'EUR',
        estimated_duration_minutes: '',
        is_active: true,
        visibility: 'all',
        customer_ids: [],
    });

    function toggleCustomer(customerId: number) {
        form.setData(
            'customer_ids',
            form.data.customer_ids.includes(customerId)
                ? form.data.customer_ids.filter((id) => id !== customerId)
                : [...form.data.customer_ids, customerId],
        );
    }

    function submit() {
        form.post(ServiceController.store.url(), { preserveScroll: true });
    }

    return (
        <>
            <Head title="Add a service" />

            <div className="space-y-6">
                <Heading
                    title="Add a service"
                    description="Add a service to your catalog"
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
                                <Label htmlFor="name">Name</Label>
                                <Input
                                    id="name"
                                    required
                                    autoFocus
                                    value={form.data.name}
                                    onChange={(event) =>
                                        form.setData('name', event.target.value)
                                    }
                                />
                                <InputError message={form.errors.name} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="description">
                                    Description{' '}
                                    <span className="text-muted-foreground">
                                        (optional)
                                    </span>
                                </Label>
                                <Textarea
                                    id="description"
                                    value={form.data.description}
                                    onChange={(event) =>
                                        form.setData(
                                            'description',
                                            event.target.value,
                                        )
                                    }
                                />
                                <InputError message={form.errors.description} />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="default_price">
                                        Default price
                                    </Label>
                                    <Input
                                        id="default_price"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        required
                                        value={form.data.default_price}
                                        onChange={(event) =>
                                            form.setData(
                                                'default_price',
                                                event.target.value,
                                            )
                                        }
                                    />
                                    <InputError
                                        message={form.errors.default_price}
                                    />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="currency">Currency</Label>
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
                                    <InputError
                                        message={form.errors.currency}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="default_tax_rate">
                                        Tax rate (%)
                                    </Label>
                                    <Input
                                        id="default_tax_rate"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        max="100"
                                        required
                                        value={form.data.default_tax_rate}
                                        onChange={(event) =>
                                            form.setData(
                                                'default_tax_rate',
                                                event.target.value,
                                            )
                                        }
                                    />
                                    <InputError
                                        message={form.errors.default_tax_rate}
                                    />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="estimated_duration_minutes">
                                        Estimated duration (minutes)
                                    </Label>
                                    <Input
                                        id="estimated_duration_minutes"
                                        type="number"
                                        step="1"
                                        min="1"
                                        required
                                        value={
                                            form.data.estimated_duration_minutes
                                        }
                                        onChange={(event) =>
                                            form.setData(
                                                'estimated_duration_minutes',
                                                event.target.value,
                                            )
                                        }
                                    />
                                    <InputError
                                        message={
                                            form.errors
                                                .estimated_duration_minutes
                                        }
                                    />
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                <Checkbox
                                    id="is_active"
                                    checked={form.data.is_active}
                                    onCheckedChange={(checked) =>
                                        form.setData(
                                            'is_active',
                                            checked === true,
                                        )
                                    }
                                />
                                <Label htmlFor="is_active">
                                    Active as soon as it's created
                                </Label>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                <Card className="max-w-xl">
                    <CardHeader>
                        <CardTitle>Who can see this service?</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid gap-2">
                            <label className="flex items-start gap-3 rounded-lg border p-3 has-[:checked]:border-primary">
                                <input
                                    type="radio"
                                    name="visibility"
                                    className="mt-1"
                                    checked={form.data.visibility === 'all'}
                                    onChange={() =>
                                        form.setData('visibility', 'all')
                                    }
                                />
                                <span>
                                    <span className="block font-medium">
                                        All customers
                                    </span>
                                    <span className="block text-sm text-muted-foreground">
                                        Every customer can see and request this
                                        service.
                                    </span>
                                </span>
                            </label>
                            <label className="flex items-start gap-3 rounded-lg border p-3 has-[:checked]:border-primary">
                                <input
                                    type="radio"
                                    name="visibility"
                                    className="mt-1"
                                    checked={
                                        form.data.visibility === 'specific'
                                    }
                                    onChange={() =>
                                        form.setData('visibility', 'specific')
                                    }
                                />
                                <span>
                                    <span className="block font-medium">
                                        Specific customers
                                    </span>
                                    <span className="block text-sm text-muted-foreground">
                                        Only the customers you pick below can
                                        see this service.
                                    </span>
                                </span>
                            </label>
                            <InputError message={form.errors.visibility} />
                        </div>

                        {form.data.visibility === 'specific' && (
                            <div className="grid gap-2">
                                <Label>Customers</Label>
                                {customers.length === 0 ? (
                                    <p className="text-sm text-muted-foreground">
                                        No customers yet — add one first.
                                    </p>
                                ) : (
                                    <div className="max-h-64 space-y-1 overflow-y-auto rounded-lg border p-2">
                                        {customers.map((customer) => (
                                            <label
                                                key={customer.id}
                                                className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-accent"
                                            >
                                                <Checkbox
                                                    checked={form.data.customer_ids.includes(
                                                        customer.id,
                                                    )}
                                                    onCheckedChange={() =>
                                                        toggleCustomer(
                                                            customer.id,
                                                        )
                                                    }
                                                />
                                                {customer.name}
                                            </label>
                                        ))}
                                    </div>
                                )}
                                <InputError
                                    message={form.errors.customer_ids}
                                />
                            </div>
                        )}
                    </CardContent>
                </Card>

                <div className="flex items-center gap-4">
                    <Button
                        type="button"
                        disabled={form.processing}
                        onClick={submit}
                    >
                        {form.processing && <Spinner />}
                        Create service
                    </Button>
                    <Button variant="ghost" type="button" asChild>
                        <Link href={index()}>Cancel</Link>
                    </Button>
                </div>
            </div>
        </>
    );
}

ServicesCreate.layout = {
    breadcrumbs: [
        { title: 'Services', href: index() },
        { title: 'Add', href: '#' },
    ],
};
