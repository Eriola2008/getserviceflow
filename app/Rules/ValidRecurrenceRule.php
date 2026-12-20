<?php

namespace App\Rules;

use App\Enums\ContractFrequency;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

/**
 * 06_BUSINESS_LOGIC.md §6.7 : structure stricte de `recurrence_rule` selon `frequency`, aucune clé
 * additionnelle acceptée.
 *
 * `once`    : { "date": "YYYY-MM-DD" }
 * `daily`   : { "interval"?: int >= 1 }
 * `weekly`  : { "interval"?: int >= 1, "days_of_week": int[] (1=lundi .. 7=dimanche, non vide, uniques) }
 * `monthly` : { "interval"?: int >= 1, "day_of_month": int (1..31) }
 */
class ValidRecurrenceRule implements ValidationRule
{
    public function __construct(private readonly ?string $frequency) {}

    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! is_array($value)) {
            $fail('The recurrence rule must be a JSON object.');

            return;
        }

        $frequency = ContractFrequency::tryFrom((string) $this->frequency);

        if ($frequency === null) {
            // La validation de `frequency` échoue déjà par ailleurs (règle `Rule::enum`) — pas de
            // message redondant ici.
            return;
        }

        $allowedKeys = match ($frequency) {
            ContractFrequency::Once => ['date'],
            ContractFrequency::Daily => ['interval'],
            ContractFrequency::Weekly => ['interval', 'days_of_week'],
            ContractFrequency::Monthly => ['interval', 'day_of_month'],
        };

        $unknownKeys = array_diff(array_keys($value), $allowedKeys);

        if ($unknownKeys !== []) {
            $fail('The recurrence rule contains keys not allowed for this frequency: :keys.')
                ->translate(['keys' => implode(', ', $unknownKeys)]);

            return;
        }

        match ($frequency) {
            ContractFrequency::Once => $this->validateOnce($value, $fail),
            ContractFrequency::Daily => $this->validateInterval($value, $fail),
            ContractFrequency::Weekly => $this->validateWeekly($value, $fail),
            ContractFrequency::Monthly => $this->validateMonthly($value, $fail),
        };
    }

    /**
     * @param  array<string, mixed>  $value
     */
    private function validateOnce(array $value, Closure $fail): void
    {
        if (! isset($value['date']) || ! is_string($value['date']) || ! preg_match('/^\d{4}-\d{2}-\d{2}$/', $value['date'])) {
            $fail('A "once" recurrence requires a date in YYYY-MM-DD format.');

            return;
        }

        // `checkdate()`, pas `strtotime()` : ce dernier normalise silencieusement une date
        // calendaire invalide (ex. "2026-02-30" devient le 2 mars) au lieu de la rejeter, ce qui
        // laisserait passer une date de récurrence incohérente (vérifié empiriquement).
        [$year, $month, $day] = array_map('intval', explode('-', $value['date']));

        if (! checkdate($month, $day, $year)) {
            $fail('The provided date is invalid.');
        }
    }

    /**
     * @param  array<string, mixed>  $value
     */
    private function validateInterval(array $value, Closure $fail): void
    {
        if (array_key_exists('interval', $value) && (! is_int($value['interval']) || $value['interval'] < 1)) {
            $fail('The interval must be an integer greater than or equal to 1.');
        }
    }

    /**
     * @param  array<string, mixed>  $value
     */
    private function validateWeekly(array $value, Closure $fail): void
    {
        $this->validateInterval($value, $fail);

        if (! isset($value['days_of_week']) || ! is_array($value['days_of_week']) || $value['days_of_week'] === []) {
            $fail('A weekly recurrence requires at least one day of the week (1 to 7, ISO-8601).');

            return;
        }

        $days = $value['days_of_week'];

        foreach ($days as $day) {
            if (! is_int($day) || $day < 1 || $day > 7) {
                $fail('Days of the week must be integers between 1 (Monday) and 7 (Sunday).');

                return;
            }
        }

        if (count($days) !== count(array_unique($days))) {
            $fail('Days of the week must not contain duplicates.');
        }
    }

    /**
     * @param  array<string, mixed>  $value
     */
    private function validateMonthly(array $value, Closure $fail): void
    {
        $this->validateInterval($value, $fail);

        if (! isset($value['day_of_month']) || ! is_int($value['day_of_month']) || $value['day_of_month'] < 1 || $value['day_of_month'] > 31) {
            $fail('The day of the month must be an integer between 1 and 31.');
        }
    }
}
