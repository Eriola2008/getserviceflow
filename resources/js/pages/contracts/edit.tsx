import { Head, Link, useForm } from '@inertiajs/react';
import ContractController from '@/actions/App/Http/Controllers/ContractController';
import { ContractStatusBadge } from '@/components/contracts/contract-status-badge';
import { ContractTransitionActions } from '@/components/contracts/contract-transition-actions';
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
import { useAppLanguage } from '@/lib/app-i18n';
import { index } from '@/routes/contracts';
import type { Contract, ContractFrequencyValue, RecurrenceRule } from '@/types';

type Props = {
    contract: Contract;
};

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

function toDateInputValue(value: string | null): string {
    return value ? value.slice(0, 10) : '';
}

export default function ContractsEdit({ contract }: Props) {
    const { strings } = useAppLanguage();
    const t = strings.contractsEdit;
    const f = strings.contractsForm;
    const WEEKDAYS: { value: number; label: string }[] = [
        { value: 1, label: f.weekdayMon },
        { value: 2, label: f.weekdayTue },
        { value: 3, label: f.weekdayWed },
        { value: 4, label: f.weekdayThu },
        { value: 5, label: f.weekdayFri },
        { value: 6, label: f.weekdaySat },
        { value: 7, label: f.weekdaySun },
    ];
    const schedule = contract.active_schedule;

    const form = useForm<{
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
        title: contract.title,
        unit_price: contract.unit_price,
        tax_rate: contract.tax_rate,
        currency: contract.currency,
        start_date: toDateInputValue(contract.start_date),
        end_date: toDateInputValue(contract.end_date),
        notes: contract.notes ?? '',
        schedule: {
            frequency: schedule?.frequency ?? 'weekly',
            recurrence_rule:
                schedule?.recurrence_rule ?? defaultRuleFor('weekly'),
            start_date: toDateInputValue(schedule?.start_date ?? null),
            end_date: toDateInputValue(schedule?.end_date ?? null),
            start_time: schedule?.start_time?.slice(0, 5) ?? '09:00',
        },
    });

    function selectFrequency(frequency: ContractFrequencyValue) {
        form.setData('schedule', {
            ...form.data.schedule,
            frequency,
            recurrence_rule: defaultRuleFor(frequency),
        });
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
        form.patch(ContractController.update.url(contract.id), {
            preserveScroll: true,
        });
    }

    const { frequency, recurrence_rule: rule } = form.data.schedule;
    const isTerminal =
        contract.status === 'ended' || contract.status === 'cancelled';

    return (
        <>
            <Head title={`${t.editHeadTitlePrefix}${contract.title}`} />

            <div className="space-y-6">
                <div className="flex flex-wrap items-center gap-3">
                    <Heading
                        title={contract.title}
                        description={`${contract.customer?.name ?? ''} — ${contract.service?.name ?? ''}`}
                    />
                    <ContractStatusBadge status={contract.status} />
                </div>

                <ContractTransitionActions contract={contract} />

                {isTerminal && (
                    <p className="text-sm text-muted-foreground">
                        {t.terminalNoticePrefix}
                        {contract.status === 'ended'
                            ? t.terminalNoticeEnded
                            : t.terminalNoticeCancelled}
                        {t.terminalNoticeSuffix}
                    </p>
                )}

                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        submit();
                    }}
                    className="max-w-2xl space-y-6"
                >
                    <Card>
                        <CardHeader>
                            <CardTitle>
                                {strings.checklistsForm.generalInfoTitle}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-2">
                                <Label htmlFor="title">{f.titleLabel}</Label>
                                <Input
                                    id="title"
                                    required
                                    disabled={isTerminal}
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
                            <CardTitle>{f.pricingTitle}</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-3 gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="unit_price">
                                        {f.priceLabel}
                                    </Label>
                                    <Input
                                        id="unit_price"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        required
                                        disabled={isTerminal}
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
                                        {f.taxRateLabel}
                                    </Label>
                                    <Input
                                        id="tax_rate"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        max="100"
                                        required
                                        disabled={isTerminal}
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
                                    <Label htmlFor="currency">
                                        {f.currencyLabel}
                                    </Label>
                                    <Input
                                        id="currency"
                                        required
                                        maxLength={3}
                                        disabled={isTerminal}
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
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>{f.recurrenceTitle}</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-2">
                                <Label htmlFor="frequency">
                                    {f.frequencyLabel}
                                </Label>
                                <Select
                                    value={frequency}
                                    onValueChange={selectFrequency}
                                    disabled={isTerminal}
                                >
                                    <SelectTrigger id="frequency">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="once">
                                            {strings.contractFrequency.once}
                                        </SelectItem>
                                        <SelectItem value="daily">
                                            {strings.contractFrequency.daily}
                                        </SelectItem>
                                        <SelectItem value="weekly">
                                            {strings.contractFrequency.weekly}
                                        </SelectItem>
                                        <SelectItem value="monthly">
                                            {strings.contractFrequency.monthly}
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                                <InputError
                                    message={form.errors['schedule.frequency']}
                                />
                            </div>

                            {frequency === 'once' && (
                                <div className="grid gap-2">
                                    <Label htmlFor="rule_date">
                                        {f.jobDateLabel}
                                    </Label>
                                    <Input
                                        id="rule_date"
                                        type="date"
                                        required
                                        disabled={isTerminal}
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
                                        {f.intervalLabel}
                                    </Label>
                                    <Input
                                        id="rule_interval"
                                        type="number"
                                        min="1"
                                        step="1"
                                        disabled={isTerminal}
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
                                    <Label>{f.daysOfWeekLabel}</Label>
                                    <div className="flex flex-wrap gap-3">
                                        {WEEKDAYS.map((day) => (
                                            <label
                                                key={day.value}
                                                className="flex items-center gap-2 text-sm"
                                            >
                                                <Checkbox
                                                    disabled={isTerminal}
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
                                </div>
                            )}

                            {frequency === 'monthly' && (
                                <div className="grid gap-2">
                                    <Label htmlFor="rule_day_of_month">
                                        {f.dayOfMonthLabel}
                                    </Label>
                                    <Input
                                        id="rule_day_of_month"
                                        type="number"
                                        min="1"
                                        max="31"
                                        disabled={isTerminal}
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
                                </div>
                            )}

                            <div className="grid grid-cols-2 gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="schedule_start_time">
                                        {f.startTimeLabel}
                                    </Label>
                                    <Input
                                        id="schedule_start_time"
                                        type="time"
                                        required
                                        disabled={isTerminal}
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
                                        {f.ruleStartDateLabel}
                                    </Label>
                                    <Input
                                        id="schedule_start_date"
                                        type="date"
                                        required
                                        disabled={isTerminal}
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
                                        {f.ruleEndDateLabel}{' '}
                                        <span className="text-muted-foreground">
                                            ({strings.common.optional})
                                        </span>
                                    </Label>
                                    <Input
                                        id="schedule_end_date"
                                        type="date"
                                        disabled={isTerminal}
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
                            <CardTitle>{f.datesAndNotesTitle}</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="start_date">
                                        {f.contractStartDateLabel}
                                    </Label>
                                    <Input
                                        id="start_date"
                                        type="date"
                                        required
                                        disabled={isTerminal}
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
                                        {f.endDateLabel}{' '}
                                        <span className="text-muted-foreground">
                                            ({strings.common.optional})
                                        </span>
                                    </Label>
                                    <Input
                                        id="end_date"
                                        type="date"
                                        disabled={isTerminal}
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
                                    {f.notesLabel}{' '}
                                    <span className="text-muted-foreground">
                                        ({strings.common.optional})
                                    </span>
                                </Label>
                                <Textarea
                                    id="notes"
                                    disabled={isTerminal}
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

                    {!isTerminal && (
                        <div className="flex items-center gap-4">
                            <Button type="submit" disabled={form.processing}>
                                {form.processing && <Spinner />}
                                {strings.common.save}
                            </Button>
                            <Button variant="ghost" type="button" asChild>
                                <Link href={index()}>
                                    {strings.common.cancel}
                                </Link>
                            </Button>
                        </div>
                    )}
                </form>
            </div>
        </>
    );
}

ContractsEdit.layout = {
    breadcrumbs: [
        { title: 'Contracts', href: index() },
        { title: 'Edit', href: '#' },
    ],
};
