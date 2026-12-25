import { Head, Link, useForm } from '@inertiajs/react';
import ContractController from '@/actions/App/Http/Controllers/ContractController';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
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
import { Textarea } from '@/components/ui/textarea';
import { index } from '@/routes/contracts';
import type {
    ContractCustomerOption,
    ContractFrequencyValue,
    ContractServiceOption,
    RecurrenceRule,
} from '@/types';

type Props = {
    customers: ContractCustomerOption[];
    services: ContractServiceOption[];
    defaultCurrency: string | null;
};

const WEEKDAYS: { value: number; label: string }[] = [
    { value: 1, label: 'Mon' },
    { value: 2, label: 'Tue' },
    { value: 3, label: 'Wed' },
    { value: 4, label: 'Thu' },
    { value: 5, label: 'Fri' },
    { value: 6, label: 'Sat' },
    { value: 7, label: 'Sun' },
];

function defaultRuleFor(frequency: ContractFrequencyValue): RecurrenceRule {
    switch (frequency) {
        case 'once':
            return { date: '' };
        case 'daily':
            return { interval: 1 };
        case 'weekly':
            return { interval: 1, days_of_week: [] };
        case 'monthly':
            return { interval: 1, day_of_month: 1 };
    }
}

export default function ContractsCreate({
    customers,
    services,
    defaultCurrency,
}: Props) {
    const form = useForm<{
        customer_id: string;
        service_id: string;
        title: string;
        unit_price: string;
        tax_rate: string;
        currency: string;
        start_date: string;
        end_date: string;
        notes: string;
        schedule: {
            frequency: ContractFrequencyValue;
            recurrence_rule: RecurrenceRule;
            start_date: string;
            end_date: string;
            start_time: string;
        };
    }>({
        customer_id: '',
        service_id: '',
        title: '',
        unit_price: '',
        tax_rate: '',
        currency: defaultCurrency ?? 'EUR',
        start_date: new Date().toISOString().slice(0, 10),
        end_date: '',
        notes: '',
        schedule: {
            frequency: 'weekly',
            recurrence_rule: { interval: 1, days_of_week: [] },
            start_date: new Date().toISOString().slice(0, 10),
            end_date: '',
            start_time: '09:00',
        },
    });

    function selectService(serviceId: string) {
        const service = services.find(
            (candidate) => String(candidate.id) === serviceId,
        );

        form.setData((data) => ({
            ...data,
            service_id: serviceId,
            unit_price: service ? service.default_price : data.unit_price,
            tax_rate: service ? service.default_tax_rate : data.tax_rate,
            currency: service ? service.currency : data.currency,
        }));
    }

    function selectFrequency(frequency: ContractFrequencyValue) {
        form.setData((data) => ({
            ...data,
            schedule: {
                ...data.schedule,
                frequency,
                recurrence_rule: defaultRuleFor(frequency),
            },
        }));
    }

    function toggleWeekday(day: number) {
        const current = form.data.schedule.recurrence_rule.days_of_week ?? [];
        const next = current.includes(day)
            ? current.filter((value) => value !== day)
            : [...current, day].sort((a, b) => a - b);

        form.setData('schedule', {
            ...form.data.schedule,
            recurrence_rule: {
                ...form.data.schedule.recurrence_rule,
                days_of_week: next,
            },
        });
    }

    function submit() {
        form.post(ContractController.store.url(), { preserveScroll: true });
    }

    const { frequency, recurrence_rule: rule } = form.data.schedule;

    return (
        <>
            <Head title="Add a contract" />

            <div className="space-y-6">
                <Heading
                    title="Add a contract"
                    description="Link a customer, a service, and a recurrence rule"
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
                            <CardTitle>Customer and service</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-2">
                                <Label htmlFor="customer_id">Customer</Label>
                                <Select
                                    value={form.data.customer_id}
                                    onValueChange={(value) =>
                                        form.setData('customer_id', value)
                                    }
                                >
                                    <SelectTrigger id="customer_id">
                                        <SelectValue placeholder="Select a customer" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {customers.map((customer) => (
                                            <SelectItem
                                                key={customer.id}
                                                value={String(customer.id)}
                                            >
                                                {customer.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError message={form.errors.customer_id} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="service_id">Service</Label>
                                <Select
                                    value={form.data.service_id}
                                    onValueChange={selectService}
                                >
                                    <SelectTrigger id="service_id">
                                        <SelectValue placeholder="Select an active service" />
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

                            <div className="grid gap-2">
                                <Label htmlFor="title">Title</Label>
                                <Input
                                    id="title"
                                    required
                                    value={form.data.title}
                                    onChange={(event) =>
                                        form.setData(
                                            'title',
                                            event.target.value,
                                        )
                                    }
                                />
                                <InputError message={form.errors.title} />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Contract pricing</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-3 gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="unit_price">Price</Label>
                                    <Input
                                        id="unit_price"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        required
                                        value={form.data.unit_price}
                                        onChange={(event) =>
                                            form.setData(
                                                'unit_price',
                                                event.target.value,
                                            )
                                        }
                                    />
                                    <InputError
                                        message={form.errors.unit_price}
                                    />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="tax_rate">
                                        Tax rate (%)
                                    </Label>
                                    <Input
                                        id="tax_rate"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        max="100"
                                        required
                                        value={form.data.tax_rate}
                                        onChange={(event) =>
                                            form.setData(
                                                'tax_rate',
                                                event.target.value,
                                            )
                                        }
                                    />
                                    <InputError
                                        message={form.errors.tax_rate}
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
                            <p className="text-sm text-muted-foreground">
                                Pre-filled from the selected service — freely
                                editable. Once the contract is created, these
                                values are never recalculated from the catalog
                                again. If you change the currency, the price is
                                never converted automatically.
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Recurrence</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-2">
                                <Label htmlFor="frequency">Frequency</Label>
                                <Select
                                    value={frequency}
                                    onValueChange={selectFrequency}
                                >
                                    <SelectTrigger id="frequency">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="once">
                                            One time
                                        </SelectItem>
                                        <SelectItem value="daily">
                                            Daily
                                        </SelectItem>
                                        <SelectItem value="weekly">
                                            Weekly
                                        </SelectItem>
                                        <SelectItem value="monthly">
                                            Monthly
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                                <InputError
                                    message={form.errors['schedule.frequency']}
                                />
                            </div>

                            {frequency === 'once' && (
                                <div className="grid gap-2">
                                    <Label htmlFor="rule_date">Job date</Label>
                                    <Input
                                        id="rule_date"
                                        type="date"
                                        required
                                        value={rule.date ?? ''}
                                        onChange={(event) =>
                                            form.setData('schedule', {
                                                ...form.data.schedule,
                                                recurrence_rule: {
                                                    date: event.target.value,
                                                },
                                            })
                                        }
                                    />
                                </div>
                            )}

                            {(frequency === 'daily' ||
                                frequency === 'weekly' ||
                                frequency === 'monthly') && (
                                <div className="grid gap-2">
                                    <Label htmlFor="rule_interval">
                                        Interval (every how many{' '}
                                        {frequency === 'daily'
                                            ? 'days'
                                            : frequency === 'weekly'
                                              ? 'weeks'
                                              : 'months'}
                                        )
                                    </Label>
                                    <Input
                                        id="rule_interval"
                                        type="number"
                                        min="1"
                                        step="1"
                                        value={rule.interval ?? 1}
                                        onChange={(event) =>
                                            form.setData('schedule', {
                                                ...form.data.schedule,
                                                recurrence_rule: {
                                                    ...rule,
                                                    interval: Number(
                                                        event.target.value,
                                                    ),
                                                },
                                            })
                                        }
                                    />
                                </div>
                            )}

                            {frequency === 'weekly' && (
                                <div className="grid gap-2">
                                    <Label>Days of the week</Label>
                                    <div className="flex flex-wrap gap-3">
                                        {WEEKDAYS.map((day) => (
                                            <label
                                                key={day.value}
                                                className="flex items-center gap-2 text-sm"
                                            >
                                                <Checkbox
                                                    checked={(
                                                        rule.days_of_week ?? []
                                                    ).includes(day.value)}
                                                    onCheckedChange={() =>
                                                        toggleWeekday(day.value)
                                                    }
                                                />
                                                {day.label}
                                            </label>
                                        ))}
                                    </div>
                                    <InputError
                                        message={
                                            form.errors[
                                                'schedule.recurrence_rule'
                                            ] as string | undefined
                                        }
                                    />
                                </div>
                            )}

                            {frequency === 'monthly' && (
                                <div className="grid gap-2">
                                    <Label htmlFor="rule_day_of_month">
                                        Day of the month
                                    </Label>
                                    <Input
                                        id="rule_day_of_month"
                                        type="number"
                                        min="1"
                                        max="31"
                                        value={rule.day_of_month ?? 1}
                                        onChange={(event) =>
                                            form.setData('schedule', {
                                                ...form.data.schedule,
                                                recurrence_rule: {
                                                    ...rule,
                                                    day_of_month: Number(
                                                        event.target.value,
                                                    ),
                                                },
                                            })
                                        }
                                    />
                                    <p className="text-sm text-muted-foreground">
                                        If the month doesn't have this day, the
                                        job will be generated on the last
                                        available day of the month.
                                    </p>
                                </div>
                            )}

                            <div className="grid grid-cols-2 gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="schedule_start_time">
                                        Start time
                                    </Label>
                                    <Input
                                        id="schedule_start_time"
                                        type="time"
                                        required
                                        value={form.data.schedule.start_time}
                                        onChange={(event) =>
                                            form.setData('schedule', {
                                                ...form.data.schedule,
                                                start_time: event.target.value,
                                            })
                                        }
                                    />
                                    <InputError
                                        message={
                                            form.errors['schedule.start_time']
                                        }
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="schedule_start_date">
                                        Rule start date
                                    </Label>
                                    <Input
                                        id="schedule_start_date"
                                        type="date"
                                        required
                                        value={form.data.schedule.start_date}
                                        onChange={(event) =>
                                            form.setData('schedule', {
                                                ...form.data.schedule,
                                                start_date: event.target.value,
                                            })
                                        }
                                    />
                                    <InputError
                                        message={
                                            form.errors['schedule.start_date']
                                        }
                                    />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="schedule_end_date">
                                        Rule end date{' '}
                                        <span className="text-muted-foreground">
                                            (optional)
                                        </span>
                                    </Label>
                                    <Input
                                        id="schedule_end_date"
                                        type="date"
                                        value={form.data.schedule.end_date}
                                        onChange={(event) =>
                                            form.setData('schedule', {
                                                ...form.data.schedule,
                                                end_date: event.target.value,
                                            })
                                        }
                                    />
                                    <InputError
                                        message={
                                            form.errors['schedule.end_date']
                                        }
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Contract dates and notes</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="start_date">
                                        Contract start date
                                    </Label>
                                    <Input
                                        id="start_date"
                                        type="date"
                                        required
                                        value={form.data.start_date}
                                        onChange={(event) =>
                                            form.setData(
                                                'start_date',
                                                event.target.value,
                                            )
                                        }
                                    />
                                    <InputError
                                        message={form.errors.start_date}
                                    />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="end_date">
                                        End date{' '}
                                        <span className="text-muted-foreground">
                                            (optional)
                                        </span>
                                    </Label>
                                    <Input
                                        id="end_date"
                                        type="date"
                                        value={form.data.end_date}
                                        onChange={(event) =>
                                            form.setData(
                                                'end_date',
                                                event.target.value,
                                            )
                                        }
                                    />
                                    <InputError
                                        message={form.errors.end_date}
                                    />
                                </div>
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="notes">
                                    Notes{' '}
                                    <span className="text-muted-foreground">
                                        (optional)
                                    </span>
                                </Label>
                                <Textarea
                                    id="notes"
                                    value={form.data.notes}
                                    onChange={(event) =>
                                        form.setData(
                                            'notes',
                                            event.target.value,
                                        )
                                    }
                                />
                                <InputError message={form.errors.notes} />
                            </div>
                        </CardContent>
                    </Card>

                    <div className="flex items-center gap-4">
                        <Button type="submit" disabled={form.processing}>
                            {form.processing && <Spinner />}
                            Create contract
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

ContractsCreate.layout = {
    breadcrumbs: [
        { title: 'Contracts', href: index() },
        { title: 'Add', href: '#' },
    ],
};
