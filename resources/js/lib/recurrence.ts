import type { ContractFrequencyValue, RecurrenceRule } from '@/types';

export const FREQUENCY_LABELS: Record<ContractFrequencyValue, string> = {
    once: 'Ponctuel',
    daily: 'Quotidien',
    weekly: 'Hebdomadaire',
    monthly: 'Mensuel',
};

const WEEKDAY_LABELS: Record<number, string> = {
    1: 'lundi',
    2: 'mardi',
    3: 'mercredi',
    4: 'jeudi',
    5: 'vendredi',
    6: 'samedi',
    7: 'dimanche',
};

/** 06_BUSINESS_LOGIC.md §8.6 : « règle de récurrence en langage lisible ». */
export function describeRecurrence(
    frequency: ContractFrequencyValue,
    rule: RecurrenceRule,
): string {
    switch (frequency) {
        case 'once':
            return rule.date
                ? `Une fois, le ${new Date(rule.date).toLocaleDateString('fr-FR')}`
                : 'Ponctuel';
        case 'daily':
            return rule.interval && rule.interval > 1
                ? `Tous les ${rule.interval} jours`
                : 'Tous les jours';
        case 'weekly': {
            const days = (rule.days_of_week ?? [])
                .map((day) => WEEKDAY_LABELS[day])
                .filter(Boolean)
                .join(', ');
            const prefix =
                rule.interval && rule.interval > 1
                    ? `Toutes les ${rule.interval} semaines`
                    : 'Toutes les semaines';

            return days ? `${prefix} (${days})` : prefix;
        }
        case 'monthly': {
            const prefix =
                rule.interval && rule.interval > 1 ? `Tous les ${rule.interval} mois` : 'Tous les mois';

            return rule.day_of_month ? `${prefix}, le ${rule.day_of_month}` : prefix;
        }
        default:
            return '';
    }
}
