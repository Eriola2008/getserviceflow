<?php

use App\Actions\Appointments\GenerateAppointmentsFromContract;
use App\Enums\SubscriptionPlan;
use App\Models\ActivityLog;
use App\Models\Appointment;
use App\Models\Contract;
use App\Models\Customer;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\Service;
use App\Models\Subscription;
use App\Models\User;
use App\Support\TenantContext;
use Carbon\CarbonImmutable;

/**
 * @return array{0: Organization, 1: User, 2: Contract}
 */
function makeActiveContractWithWeeklySchedule(array $scheduleOverrides = [], array $contractOverrides = []): array
{
    $organization = Organization::factory()->create();
    $owner = User::factory()->create();

    OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
    ]);

    app(TenantContext::class)->setOrganization($organization->id);

    $customer = Customer::factory()->create(['organization_id' => $organization->id]);
    $service = Service::factory()->create([
        'organization_id' => $organization->id,
        'estimated_duration_minutes' => 60,
    ]);

    $contract = Contract::factory()->create(array_merge([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'status' => 'active',
        'start_date' => '2026-01-01',
    ], $contractOverrides));

    $contract->schedules()->create(array_merge([
        'organization_id' => $organization->id,
        'frequency' => 'weekly',
        'recurrence_rule' => ['interval' => 1, 'days_of_week' => [1]], // tous les lundis
        'start_date' => '2026-01-05', // un lundi
        'start_time' => '09:00:00',
        'is_active' => true,
    ], $scheduleOverrides));

    app(TenantContext::class)->markUnresolved();

    return [$organization, $owner, $contract->fresh()];
}

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('generates one appointment per occurrence within the requested window', function () {
    [$organization, , $contract] = makeActiveContractWithWeeklySchedule();

    app(TenantContext::class)->setOrganization($organization->id);

    $created = app(GenerateAppointmentsFromContract::class)->handle(
        $contract,
        CarbonImmutable::parse('2026-01-01'),
        CarbonImmutable::parse('2026-01-31'),
    );

    // Lundis entre le 01/01 et le 31/01 à partir du 05/01 : 05, 12, 19, 26.
    expect($created)->toHaveCount(4)
        ->and(Appointment::where('contract_id', $contract->id)->count())->toBe(4)
        ->and(ActivityLog::where('action', 'appointment.generated')->where('subject_id', $contract->id)->exists())->toBeTrue();
});

it('stops auto-generating once the plan monthly appointment limit is reached, without touching already-created ones', function () {
    [$organization, , $contract] = makeActiveContractWithWeeklySchedule();

    Subscription::factory()->active(SubscriptionPlan::Starter)->create([
        'organization_id' => $organization->id,
    ]);

    app(TenantContext::class)->setOrganization($organization->id);

    // Déjà 29 interventions ce mois-ci (peu importe lesquelles) : il ne reste qu'un seul
    // emplacement avant la limite Starter (30/mois).
    Appointment::factory()->count(29)->create([
        'organization_id' => $organization->id,
        'created_at' => now(),
    ]);

    $created = app(GenerateAppointmentsFromContract::class)->handle(
        $contract,
        CarbonImmutable::parse('2026-01-01'),
        CarbonImmutable::parse('2026-01-31'),
    );

    // 4 occurrences possibles (05, 12, 19, 26 janvier) mais une seule place disponible.
    expect($created)->toHaveCount(1)
        ->and(Appointment::where('contract_id', $contract->id)->count())->toBe(1)
        ->and(ActivityLog::where('action', 'appointment.generation_capped')->where('subject_id', $contract->id)->exists())->toBeTrue();
});

it('is idempotent: running generation twice on the same window never creates duplicates', function () {
    [$organization, , $contract] = makeActiveContractWithWeeklySchedule();

    app(TenantContext::class)->setOrganization($organization->id);

    app(GenerateAppointmentsFromContract::class)->handle($contract, CarbonImmutable::parse('2026-01-01'), CarbonImmutable::parse('2026-01-31'));
    $secondRun = app(GenerateAppointmentsFromContract::class)->handle($contract, CarbonImmutable::parse('2026-01-01'), CarbonImmutable::parse('2026-01-31'));

    expect($secondRun)->toHaveCount(0)
        ->and(Appointment::where('contract_id', $contract->id)->count())->toBe(4);
});

it('is idempotent across overlapping windows: extending the window only creates the new occurrences', function () {
    [$organization, , $contract] = makeActiveContractWithWeeklySchedule();

    app(TenantContext::class)->setOrganization($organization->id);

    app(GenerateAppointmentsFromContract::class)->handle($contract, CarbonImmutable::parse('2026-01-01'), CarbonImmutable::parse('2026-01-31'));
    $secondRun = app(GenerateAppointmentsFromContract::class)->handle($contract, CarbonImmutable::parse('2026-01-01'), CarbonImmutable::parse('2026-02-28'));

    // Février : lundis 02, 09, 16, 23 -> 4 nouvelles occurrences, les 4 de janvier inchangées.
    expect($secondRun)->toHaveCount(4)
        ->and(Appointment::where('contract_id', $contract->id)->count())->toBe(8);
});

it('never retroactively modifies already-generated appointments when the contract schedule changes afterwards', function () {
    [$organization, , $contract] = makeActiveContractWithWeeklySchedule();

    app(TenantContext::class)->setOrganization($organization->id);

    app(GenerateAppointmentsFromContract::class)->handle($contract, CarbonImmutable::parse('2026-01-01'), CarbonImmutable::parse('2026-01-31'));

    $firstGenerated = Appointment::where('contract_id', $contract->id)->orderBy('scheduled_start_at')->first();
    $originalStart = $firstGenerated->scheduled_start_at->copy();
    $originalPrice = $firstGenerated->unit_price;

    // La récurrence change du tout au tout (mensuel au lieu d'hebdomadaire) et le prix du contrat
    // change aussi — rien de tout cela ne doit affecter les interventions déjà générées.
    $contract->activeSchedule()->first()->update([
        'frequency' => 'monthly',
        'recurrence_rule' => ['interval' => 1, 'day_of_month' => 15],
    ]);
    $contract->update(['unit_price' => 999]);

    $firstGenerated->refresh();

    expect($firstGenerated->scheduled_start_at->equalTo($originalStart))->toBeTrue()
        ->and((string) $firstGenerated->unit_price)->toBe((string) $originalPrice);
});

it('does not generate anything for a paused contract', function () {
    [$organization, , $contract] = makeActiveContractWithWeeklySchedule(contractOverrides: ['status' => 'paused']);

    app(TenantContext::class)->setOrganization($organization->id);

    $created = app(GenerateAppointmentsFromContract::class)->handle(
        $contract,
        CarbonImmutable::parse('2026-01-01'),
        CarbonImmutable::parse('2026-01-31'),
    );

    expect($created)->toHaveCount(0)
        ->and(Appointment::where('contract_id', $contract->id)->count())->toBe(0);
});

it('does not generate anything for a contract without an active schedule', function () {
    [$organization, , $contract] = makeActiveContractWithWeeklySchedule();

    app(TenantContext::class)->setOrganization($organization->id);
    $contract->activeSchedule()->first()->update(['is_active' => false]);

    $created = app(GenerateAppointmentsFromContract::class)->handle(
        $contract,
        CarbonImmutable::parse('2026-01-01'),
        CarbonImmutable::parse('2026-01-31'),
    );

    expect($created)->toHaveCount(0);
});

it('stops generating past the schedule end_date without being told to', function () {
    [$organization, , $contract] = makeActiveContractWithWeeklySchedule(['end_date' => '2026-01-12']);

    app(TenantContext::class)->setOrganization($organization->id);

    $created = app(GenerateAppointmentsFromContract::class)->handle(
        $contract,
        CarbonImmutable::parse('2026-01-01'),
        CarbonImmutable::parse('2026-01-31'),
    );

    // Seulement les lundis 05 et 12, pas le 19 ni le 26 (au-delà de la fin de la règle).
    expect($created)->toHaveCount(2);
});

it('does not duplicate an appointment manually created at the exact same contract/date slot', function () {
    [$organization, , $contract] = makeActiveContractWithWeeklySchedule();

    app(TenantContext::class)->setOrganization($organization->id);

    Appointment::create([
        'customer_id' => $contract->customer_id,
        'contract_id' => $contract->id,
        'service_id' => $contract->service_id,
        'title' => $contract->title,
        'unit_price' => $contract->unit_price,
        'tax_rate' => $contract->tax_rate,
        'currency' => $contract->currency,
        'scheduled_start_at' => '2026-01-05 09:00:00',
        'scheduled_end_at' => '2026-01-05 10:00:00',
        'status' => 'scheduled',
    ]);

    $created = app(GenerateAppointmentsFromContract::class)->handle(
        $contract,
        CarbonImmutable::parse('2026-01-01'),
        CarbonImmutable::parse('2026-01-31'),
    );

    // 05/01 déjà présent manuellement -> seulement 12, 19, 26 générés par l'Action.
    expect($created)->toHaveCount(3)
        ->and(Appointment::where('contract_id', $contract->id)->count())->toBe(4);
});
