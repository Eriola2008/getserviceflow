<?php

use App\Actions\Appointments\ResolveContractScheduleOccurrences;
use App\Models\Contract;
use App\Models\ContractSchedule;
use Carbon\CarbonImmutable;

/**
 * `ResolveContractScheduleOccurrences` est une fonction pure (aucune écriture en base) : les
 * modèles Eloquent ci-dessous ne sont jamais sauvegardés, seulement remplis en mémoire via
 * `forceFill()`. Placé dans `tests/Feature` plutôt que `tests/Unit` : le cast `date` d'Eloquent
 * passe par la façade `Date`, qui exige un conteneur résolu — or `tests/Unit` n'amorce
 * volontairement pas le conteneur Laravel (voir tests/Pest.php).
 */
function makeSchedule(array $attributes): ContractSchedule
{
    return (new ContractSchedule)->forceFill(array_merge([
        'frequency' => 'daily',
        'recurrence_rule' => ['interval' => 1],
        'start_date' => '2026-01-01',
        'end_date' => null,
        'start_time' => '09:00:00',
        'is_active' => true,
    ], $attributes));
}

function makeContractForResolver(?string $endDate = null): Contract
{
    return (new Contract)->forceFill(['end_date' => $endDate]);
}

function occurrenceDates(array $occurrences): array
{
    return array_map(fn (array $occurrence) => $occurrence['start']->toDateString(), $occurrences);
}

it('resolves a single "once" occurrence on its exact date, never before or after', function () {
    $schedule = makeSchedule(['frequency' => 'once', 'recurrence_rule' => ['date' => '2026-03-15']]);
    $contract = makeContractForResolver();

    $occurrences = app(ResolveContractScheduleOccurrences::class)->handle(
        $schedule,
        $contract,
        'UTC',
        CarbonImmutable::parse('2026-01-01'),
        CarbonImmutable::parse('2026-12-31'),
        60,
    );

    expect(occurrenceDates($occurrences))->toBe(['2026-03-15']);
});

it('resolves daily occurrences at the given interval', function () {
    $schedule = makeSchedule(['frequency' => 'daily', 'recurrence_rule' => ['interval' => 3], 'start_date' => '2026-01-01']);
    $contract = makeContractForResolver();

    $occurrences = app(ResolveContractScheduleOccurrences::class)->handle(
        $schedule,
        $contract,
        'UTC',
        CarbonImmutable::parse('2026-01-01'),
        CarbonImmutable::parse('2026-01-10'),
        30,
    );

    expect(occurrenceDates($occurrences))->toBe(['2026-01-01', '2026-01-04', '2026-01-07', '2026-01-10']);
});

it('resolves weekly occurrences on Monday and Wednesday across two weeks', function () {
    $schedule = makeSchedule([
        'frequency' => 'weekly',
        'recurrence_rule' => ['interval' => 1, 'days_of_week' => [1, 3]],
        'start_date' => '2026-01-05',
    ]);
    $contract = makeContractForResolver();

    $occurrences = app(ResolveContractScheduleOccurrences::class)->handle(
        $schedule,
        $contract,
        'UTC',
        CarbonImmutable::parse('2026-01-05'),
        CarbonImmutable::parse('2026-01-16'),
        45,
    );

    expect(occurrenceDates($occurrences))->toBe(['2026-01-05', '2026-01-07', '2026-01-12', '2026-01-14']);
});

it('resolves biweekly occurrences, skipping the off week entirely', function () {
    // Semaine de référence : 2026-01-05 (lundi). Intervalle 2 -> occurrence toutes les 2 semaines.
    $schedule = makeSchedule([
        'frequency' => 'weekly',
        'recurrence_rule' => ['interval' => 2, 'days_of_week' => [1]],
        'start_date' => '2026-01-05',
    ]);
    $contract = makeContractForResolver();

    $occurrences = app(ResolveContractScheduleOccurrences::class)->handle(
        $schedule,
        $contract,
        'UTC',
        CarbonImmutable::parse('2026-01-05'),
        CarbonImmutable::parse('2026-02-02'),
        30,
    );

    // Lundis : 05/01 (semaine 0, incluse), 12/01 (semaine 1, exclue), 19/01 (semaine 2, incluse),
    // 26/01 (semaine 3, exclue), 02/02 (semaine 4, incluse).
    expect(occurrenceDates($occurrences))->toBe(['2026-01-05', '2026-01-19', '2026-02-02']);
});

it('resolves monthly occurrences, clamping an overflowing day to the last day of shorter months', function () {
    $schedule = makeSchedule([
        'frequency' => 'monthly',
        'recurrence_rule' => ['interval' => 1, 'day_of_month' => 31],
        'start_date' => '2026-01-31',
    ]);
    $contract = makeContractForResolver();

    $occurrences = app(ResolveContractScheduleOccurrences::class)->handle(
        $schedule,
        $contract,
        'UTC',
        CarbonImmutable::parse('2026-01-01'),
        CarbonImmutable::parse('2026-04-30'),
        30,
    );

    // Janvier a 31 jours (exact), février clampé à 28 (2026 n'est pas bissextile), mars 31 (exact),
    // avril clampé à 30.
    expect(occurrenceDates($occurrences))->toBe(['2026-01-31', '2026-02-28', '2026-03-31', '2026-04-30']);
});

it('stops generating once the schedule end_date is passed, even if the window extends further', function () {
    $schedule = makeSchedule([
        'frequency' => 'daily',
        'recurrence_rule' => ['interval' => 1],
        'start_date' => '2026-01-01',
        'end_date' => '2026-01-05',
    ]);
    $contract = makeContractForResolver();

    $occurrences = app(ResolveContractScheduleOccurrences::class)->handle(
        $schedule,
        $contract,
        'UTC',
        CarbonImmutable::parse('2026-01-01'),
        CarbonImmutable::parse('2026-01-31'),
        30,
    );

    expect(occurrenceDates($occurrences))->toBe(['2026-01-01', '2026-01-02', '2026-01-03', '2026-01-04', '2026-01-05']);
});

it('stops generating once the contract end_date is passed, even if the schedule has none', function () {
    $schedule = makeSchedule([
        'frequency' => 'daily',
        'recurrence_rule' => ['interval' => 1],
        'start_date' => '2026-01-01',
        'end_date' => null,
    ]);
    $contract = makeContractForResolver('2026-01-03');

    $occurrences = app(ResolveContractScheduleOccurrences::class)->handle(
        $schedule,
        $contract,
        'UTC',
        CarbonImmutable::parse('2026-01-01'),
        CarbonImmutable::parse('2026-01-31'),
        30,
    );

    expect(occurrenceDates($occurrences))->toBe(['2026-01-01', '2026-01-02', '2026-01-03']);
});

it('never resolves an occurrence before the schedule start_date, even if the window starts earlier', function () {
    $schedule = makeSchedule([
        'frequency' => 'daily',
        'recurrence_rule' => ['interval' => 1],
        'start_date' => '2026-01-10',
    ]);
    $contract = makeContractForResolver();

    $occurrences = app(ResolveContractScheduleOccurrences::class)->handle(
        $schedule,
        $contract,
        'UTC',
        CarbonImmutable::parse('2026-01-01'),
        CarbonImmutable::parse('2026-01-12'),
        30,
    );

    expect(occurrenceDates($occurrences))->toBe(['2026-01-10', '2026-01-11', '2026-01-12']);
});

it('returns no occurrence when the window ends before the schedule starts', function () {
    $schedule = makeSchedule(['frequency' => 'daily', 'start_date' => '2026-06-01']);
    $contract = makeContractForResolver();

    $occurrences = app(ResolveContractScheduleOccurrences::class)->handle(
        $schedule,
        $contract,
        'UTC',
        CarbonImmutable::parse('2026-01-01'),
        CarbonImmutable::parse('2026-01-31'),
        30,
    );

    expect($occurrences)->toBe([]);
});

it('builds start/end datetimes honoring the schedule start_time and the service duration', function () {
    $schedule = makeSchedule([
        'frequency' => 'once',
        'recurrence_rule' => ['date' => '2026-05-10'],
        'start_time' => '14:30:00',
    ]);
    $contract = makeContractForResolver();

    $occurrences = app(ResolveContractScheduleOccurrences::class)->handle(
        $schedule,
        $contract,
        'UTC',
        CarbonImmutable::parse('2026-01-01'),
        CarbonImmutable::parse('2026-12-31'),
        90,
    );

    expect($occurrences)->toHaveCount(1)
        ->and($occurrences[0]['start']->format('Y-m-d H:i'))->toBe('2026-05-10 14:30')
        ->and($occurrences[0]['end']->format('Y-m-d H:i'))->toBe('2026-05-10 16:00');
});

it('resolves the datetime in the organization timezone, not the server timezone, and normalizes the result to UTC for safe persistence', function () {
    $schedule = makeSchedule([
        'frequency' => 'once',
        'recurrence_rule' => ['date' => '2026-05-10'],
        'start_time' => '09:00:00',
    ]);
    $contract = makeContractForResolver();

    $occurrences = app(ResolveContractScheduleOccurrences::class)->handle(
        $schedule,
        $contract,
        'America/New_York',
        CarbonImmutable::parse('2026-01-01'),
        CarbonImmutable::parse('2026-12-31'),
        60,
    );

    expect($occurrences)->toHaveCount(1);
    $start = $occurrences[0]['start'];

    // Le Carbon retourné est déjà normalisé en UTC (`->utc()`, vérifié par round-trip réel
    // PostgreSQL) — jamais laissé dans le fuseau de l'organisation, qu'Eloquent sérialiserait
    // telle quelle sans conversion, faisant dériver silencieusement l'heure stockée (audit
    // priorité pré-Phase 10).
    expect($start->timezone->getName())->toBe('UTC')
        // En UTC, 09:00 America/New_York (EDT, UTC-4 en mai) correspond à 13:00.
        ->and($start->format('H:i'))->toBe('13:00')
        // Reconverti dans le fuseau de l'organisation, l'heure murale saisie (9h) est préservée.
        ->and($start->clone()->setTimezone('America/New_York')->format('H:i'))->toBe('09:00');
});
