import type { ContractFrequencyValue, RecurrenceRule } from '@/types';

export const FREQUENCY_LABELS: Record<ContractFrequencyValue, string> = {
    once: 'One time',
    daily: 'Daily',
    weekly: 'Weekly',
    monthly: 'Monthly',
};

const WEEKDAY_LABELS: Record<number, string> = {
    1: 'Monday',
    2: 'Tuesday',
    3: 'Wednesday',
    4: 'Thursday',
    5: 'Friday',
    6: 'Saturday',
    7: 'Sunday',
};

/** 06_BUSINESS_LOGIC.md §8.6 : « règle de récurrence en langage lisible ». */
export function describeRecurrence(
    frequency: ContractFrequencyValue,
    rule: RecurrenceRule,
): string {
    switch (frequency) {
        case 'once':
            return rule.date
                ? `Once, on ${new Date(rule.date).toLocaleDateString('en-US')}`
                : 'One time';
        case 'daily':
            return rule.interval && rule.interval > 1
                ? `Every ${rule.interval} days`
                : 'Every day';
        case 'weekly': {
            const days = (rule.days_of_week ?? [])
                .map((day) => WEEKDAY_LABELS[day])
                .filter(Boolean)
                .join(', ');
            const prefix =
                rule.interval && rule.interval > 1
                    ? `Every ${rule.interval} weeks`
                    : 'Every week';

            return days ? `${prefix} (${days})` : prefix;
        }
        case 'monthly': {
            const prefix =
                rule.interval && rule.interval > 1
                    ? `Every ${rule.interval} months`
                    : 'Every month';

            return rule.day_of_month
                ? `${prefix}, on day ${rule.day_of_month}`
                : prefix;
        }
        default:
            return '';
    }
}
