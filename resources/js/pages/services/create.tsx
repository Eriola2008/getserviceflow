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
import { useAppLanguage } from '@/lib/app-i18n';
import {
    SERVICE_ICON_OPTIONS,
    SERVICE_TEMPLATES,
    serviceIcon,
    type ServiceIconKey,
} from '@/lib/service-catalog';
import { index } from '@/routes/services';
import type { ServiceCustomerOption, ServiceVisibilityValue } from '@/types';

type Props = {
    defaultCurrency: string | null;
    customers: ServiceCustomerOption[];
};

export default function ServicesCreate({ defaultCurrency, customers }: Props) {
    const { strings } = useAppLanguage();
    const t = strings.servicesCreate;
    const f = strings.servicesForm;
    const form = useForm<{
        name: string;
        description: string;
        icon: ServiceIconKey | '';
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
        icon: '',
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

    function applyTemplate(template: (typeof SERVICE_TEMPLATES)[number]) {
        form.setData((data) => ({
            ...data,
            name: template.name,
            description: template.description,
            icon: template.icon,
            estimated_duration_minutes: String(
                template.estimated_duration_minutes,
            ),
        }));
    }

    function submit() {
        form.post(ServiceController.store.url(), { preserveScroll: true });
    }

    return (
        <>
            <Head title={t.headTitle} />

            <div className="space-y-6">
                <Heading title={t.title} description={t.description} />

                <Card className="max-w-xl">
                    <CardHeader>
                        <CardTitle>{t.quickAddTitle}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="mb-3 text-sm text-muted-foreground">
                            {t.quickAddNotice}
                        </p>
                        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                            {SERVICE_TEMPLATES.map((template) => {
                                const Icon = serviceIcon(template.icon);

                                return (
                                    <button
                                        key={template.name}
                                        type="button"
                                        onClick={() => applyTemplate(template)}
                                        className="flex flex-col items-center gap-1.5 rounded-lg border p-3 text-center text-xs hover:border-primary hover:bg-accent"
                                    >
                                        <Icon className="size-5 text-primary" />
                                        <span className="line-clamp-2">
                                            {template.name}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </CardContent>
                </Card>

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
                                <Label htmlFor="name">{f.nameLabel}</Label>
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
                                    {f.descriptionLabel}{' '}
                                    <span className="text-muted-foreground">
                                        ({strings.common.optional})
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

                            <div className="grid gap-2">
                                <Label>{f.iconLabel}</Label>
                                <div className="grid grid-cols-6 gap-2 sm:grid-cols-8">
                                    {SERVICE_ICON_OPTIONS.map((option) => {
                                        const Icon = serviceIcon(option.key);
                                        const selected =
                                            form.data.icon === option.key;

                                        return (
                                            <button
                                                key={option.key}
                                                type="button"
                                                title={option.label}
                                                onClick={() =>
                                                    form.setData(
                                                        'icon',
                                                        option.key,
                                                    )
                                                }
                                                className={`flex aspect-square items-center justify-center rounded-lg border ${selected ? 'border-primary bg-primary/10 text-primary' : 'hover:bg-accent'}`}
                                            >
                                                <Icon className="size-5" />
                                                <span className="sr-only">
                                                    {option.label}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                                <InputError message={form.errors.icon} />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="default_price">
                                        {f.referencePriceLabel}{' '}
                                        <span className="text-muted-foreground">
                                            ({strings.common.optional})
                                        </span>
                                    </Label>
                                    <Input
                                        id="default_price"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        placeholder={
                                            f.referencePricePlaceholder
                                        }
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
                                    <Label htmlFor="currency">
                                        {f.currencyLabel}
                                    </Label>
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
                            <p className="-mt-3 text-xs text-muted-foreground">
                                {f.priceNeverShownNotice}
                            </p>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="default_tax_rate">
                                        {f.taxRateLabel}{' '}
                                        <span className="text-muted-foreground">
                                            ({strings.common.optional})
                                        </span>
                                    </Label>
                                    <Input
                                        id="default_tax_rate"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        max="100"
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
                                        {f.estimatedDurationLabel}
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
                                    {t.activeAsCreatedLabel}
                                </Label>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                <Card className="max-w-xl">
                    <CardHeader>
                        <CardTitle>{f.whoCanSeeTitle}</CardTitle>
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
                                        {f.allCustomersLabel}
                                    </span>
                                    <span className="block text-sm text-muted-foreground">
                                        {f.allCustomersDescription}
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
                                        {f.specificCustomersLabel}
                                    </span>
                                    <span className="block text-sm text-muted-foreground">
                                        {f.specificCustomersDescription}
                                    </span>
                                </span>
                            </label>
                            <InputError message={form.errors.visibility} />
                        </div>

                        {form.data.visibility === 'specific' && (
                            <div className="grid gap-2">
                                <Label>{f.customersLabel}</Label>
                                {customers.length === 0 ? (
                                    <p className="text-sm text-muted-foreground">
                                        {f.noCustomersYet}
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
                        {t.submit}
                    </Button>
                    <Button variant="ghost" type="button" asChild>
                        <Link href={index()}>{strings.common.cancel}</Link>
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
