<?php

use App\Rules\ValidRecurrenceRule;

/**
 * `tests/Unit` n'amorce pas le conteneur Laravel (voir tests/Pest.php — seuls Feature/Concurrency
 * l'amorcent) : ce stub remplace `Illuminate\Translation\PotentiallyTranslatedString` (qui
 * dépendrait du conteneur) sans en changer le contrat utilisé par la Rule (`translate()` chaînable).
 */
final class FakePotentiallyTranslatedString
{
    public function translate(array $replace = []): string
    {
        return $replace === [] ? '' : implode(', ', $replace);
    }
}

/**
 * @return array<int, string>
 */
function recurrenceErrors(?string $frequency, mixed $value): array
{
    $errors = [];
    $rule = new ValidRecurrenceRule($frequency);

    $rule->validate('recurrence_rule', $value, function (string $message) use (&$errors) {
        $errors[] = $message;

        return new FakePotentiallyTranslatedString;
    });

    return $errors;
}

// --- once ---

it('accepts a valid once rule', function () {
    expect(recurrenceErrors('once', ['date' => '2026-03-15']))->toBe([]);
});

it('rejects a once rule with a malformed date', function () {
    expect(recurrenceErrors('once', ['date' => '15/03/2026']))->not->toBe([]);
});

it('rejects a once rule with an invalid calendar date', function () {
    expect(recurrenceErrors('once', ['date' => '2026-02-30']))->not->toBe([]);
});

it('rejects a once rule missing the date key', function () {
    expect(recurrenceErrors('once', []))->not->toBe([]);
});

// --- daily ---

it('accepts a daily rule without an interval (defaults to 1 downstream)', function () {
    expect(recurrenceErrors('daily', []))->toBe([]);
});

it('accepts a daily rule with a valid interval', function () {
    expect(recurrenceErrors('daily', ['interval' => 3]))->toBe([]);
});

it('rejects a daily rule with interval zero or negative', function () {
    expect(recurrenceErrors('daily', ['interval' => 0]))->not->toBe([])
        ->and(recurrenceErrors('daily', ['interval' => -1]))->not->toBe([]);
});

it('rejects a daily rule with a non-integer interval', function () {
    expect(recurrenceErrors('daily', ['interval' => '2']))->not->toBe([])
        ->and(recurrenceErrors('daily', ['interval' => 2.5]))->not->toBe([]);
});

// --- weekly : jours ISO-8601 ---

it('accepts a weekly rule with valid ISO-8601 weekdays', function () {
    expect(recurrenceErrors('weekly', ['days_of_week' => [1, 7]]))->toBe([]);
});

it('rejects weekdays outside the 1-7 ISO-8601 range', function () {
    expect(recurrenceErrors('weekly', ['days_of_week' => [0]]))->not->toBe([])
        ->and(recurrenceErrors('weekly', ['days_of_week' => [8]]))->not->toBe([]);
});

it('rejects an empty weekday list', function () {
    expect(recurrenceErrors('weekly', ['days_of_week' => []]))->not->toBe([]);
});

it('rejects duplicate weekdays', function () {
    expect(recurrenceErrors('weekly', ['days_of_week' => [1, 1]]))->not->toBe([]);
});

it('rejects a missing days_of_week key for weekly', function () {
    expect(recurrenceErrors('weekly', ['interval' => 1]))->not->toBe([]);
});

// --- monthly : bornes 1..31 et acceptation du débordement (la résolution revient à la Phase 7) ---

it('accepts day_of_month at both boundaries, including 31 regardless of target month', function () {
    // Volontairement non résolu contre un mois précis ici : la Phase 6 ne fait que stocker et
    // valider la borne 1..31, le débordement (ex. 31 en avril -> 30 avril) est une responsabilité
    // de génération, exclusivement Phase 7 (06_BUSINESS_LOGIC.md §6.8).
    expect(recurrenceErrors('monthly', ['day_of_month' => 1]))->toBe([])
        ->and(recurrenceErrors('monthly', ['day_of_month' => 31]))->toBe([]);
});

it('rejects day_of_month outside 1..31', function () {
    expect(recurrenceErrors('monthly', ['day_of_month' => 0]))->not->toBe([])
        ->and(recurrenceErrors('monthly', ['day_of_month' => 32]))->not->toBe([]);
});

it('rejects a missing day_of_month key for monthly', function () {
    expect(recurrenceErrors('monthly', ['interval' => 1]))->not->toBe([]);
});

// --- clés inconnues : validation stricte ---

it('rejects any key not allowed for the given frequency', function () {
    expect(recurrenceErrors('once', ['date' => '2026-03-15', 'interval' => 1]))->not->toBe([])
        ->and(recurrenceErrors('daily', ['interval' => 1, 'days_of_week' => [1]]))->not->toBe([])
        ->and(recurrenceErrors('monthly', ['day_of_month' => 1, 'days_of_week' => [1]]))->not->toBe([]);
});

// --- forme générale ---

it('rejects a non-array value', function () {
    expect(recurrenceErrors('daily', 'not-an-array'))->not->toBe([]);
});

it('does not duplicate an error when the frequency itself is invalid (left to its own validation rule)', function () {
    expect(recurrenceErrors('yearly', ['anything' => true]))->toBe([])
        ->and(recurrenceErrors(null, ['anything' => true]))->toBe([]);
});
