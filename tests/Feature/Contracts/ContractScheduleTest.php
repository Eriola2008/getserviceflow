<?php

use App\Models\Contract;
use App\Models\ContractSchedule;
use App\Models\Customer;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\Service;
use App\Models\User;
use App\Support\TenantContext;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\Schema;

/**
 * @return array{0: Organization, 1: User, 2: Customer, 3: Service}
 */
function makeOwnerWithCustomerAndServiceForSchedules(): array
{
    $organization = Organization::factory()->create();
    $user = User::factory()->create(['email_verified_at' => now()]);

    OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $user->id,
    ]);

    $customer = Customer::factory()->create(['organization_id' => $organization->id]);
    $service = Service::factory()->create(['organization_id' => $organization->id]);

    return [$organization, $user, $customer, $service];
}

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it("rejects a schedule start_date earlier than the contract's own start_date", function () {
    [, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForSchedules();

    $this->actingAs($owner)->post(route('contracts.store'), [
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'title' => 'Contrat',
        'unit_price' => 100,
        'tax_rate' => 20,
        'currency' => 'EUR',
        'start_date' => '2026-06-01',
        'schedule' => [
            'frequency' => 'daily',
            'recurrence_rule' => ['interval' => 1],
            'start_date' => '2026-01-01', // antérieure au contrat
            'start_time' => '09:00',
        ],
    ])->assertSessionHasErrors(['schedule.start_date']);

    expect(Contract::count())->toBe(0);
});

it("rejects a schedule end_date beyond the contract's own end_date", function () {
    [, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForSchedules();

    $this->actingAs($owner)->post(route('contracts.store'), [
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'title' => 'Contrat',
        'unit_price' => 100,
        'tax_rate' => 20,
        'currency' => 'EUR',
        'start_date' => '2026-01-01',
        'end_date' => '2026-06-01',
        'schedule' => [
            'frequency' => 'daily',
            'recurrence_rule' => ['interval' => 1],
            'start_date' => '2026-01-15',
            'end_date' => '2026-07-01', // dépasse la fin du contrat
            'start_time' => '09:00',
        ],
    ])->assertSessionHasErrors(['schedule.end_date']);

    expect(Contract::count())->toBe(0);
});

it('accepts a schedule end_date when the contract has no end_date at all (no spurious bound)', function () {
    [, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForSchedules();

    $this->actingAs($owner)->post(route('contracts.store'), [
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'title' => 'Contrat',
        'unit_price' => 100,
        'tax_rate' => 20,
        'currency' => 'EUR',
        'start_date' => '2026-01-01',
        'schedule' => [
            'frequency' => 'daily',
            'recurrence_rule' => ['interval' => 1],
            'start_date' => '2026-01-15',
            'end_date' => '2026-12-01',
            'start_time' => '09:00',
        ],
    ])->assertRedirect(route('contracts.index'));

    expect(Contract::count())->toBe(1);
});

/**
 * Scindé en deux tests distincts (plutôt qu'un seul enchaînant succès/échec/succès) : sous
 * PostgreSQL, une requête en échec marque toute la transaction englobante comme avortée — toute
 * requête suivante dans la même transaction est rejetée même si elle est par ailleurs valide
 * (SQLSTATE 25P02), contrairement à SQLite. Chaque `it()` repart d'une transaction `RefreshDatabase`
 * fraîche, évitant ce piège sans recourir à un SAVEPOINT manuel.
 */
it('rejects a second active schedule for the same contract at the database level', function () {
    [$organization, , $customer, $service] = makeOwnerWithCustomerAndServiceForSchedules();

    app(TenantContext::class)->setOrganization($organization->id);

    $contract = Contract::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
    ]);

    $contract->schedules()->create([
        'organization_id' => $organization->id,
        'frequency' => 'daily',
        'recurrence_rule' => ['interval' => 1],
        'start_date' => '2026-01-01',
        'start_time' => '09:00',
        'is_active' => true,
    ]);

    // Une seconde ligne active sur le même contrat doit être rejetée par l'index unique partiel
    // (contract_schedules_one_active_per_contract, 03_DATABASE_SCHEMA.md §15) — vérifié ici au
    // niveau Eloquent/DB réel, sous SQLite (PRAGMA foreign_keys=1 + index partiel) et sous
    // PostgreSQL (confirmé par exécution réelle contre serviceflow_test).
    expect(fn () => $contract->schedules()->create([
        'organization_id' => $organization->id,
        'frequency' => 'monthly',
        'recurrence_rule' => ['day_of_month' => 1],
        'start_date' => '2026-01-01',
        'start_time' => '10:00',
        'is_active' => true,
    ]))->toThrow(QueryException::class);
});

it('allows retaining an inactive schedule alongside the active one', function () {
    [$organization, , $customer, $service] = makeOwnerWithCustomerAndServiceForSchedules();

    app(TenantContext::class)->setOrganization($organization->id);

    $contract = Contract::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
    ]);

    $contract->schedules()->create([
        'organization_id' => $organization->id,
        'frequency' => 'daily',
        'recurrence_rule' => ['interval' => 1],
        'start_date' => '2026-01-01',
        'start_time' => '09:00',
        'is_active' => true,
    ]);

    // Une ligne INACTIVE supplémentaire est autorisée (schéma : conservation possible de règles
    // désactivées, hors index partiel).
    $contract->schedules()->create([
        'organization_id' => $organization->id,
        'frequency' => 'once',
        'recurrence_rule' => ['date' => '2026-03-01'],
        'start_date' => '2026-01-01',
        'start_time' => '11:00',
        'is_active' => false,
    ]);

    expect($contract->schedules()->count())->toBe(2)
        ->and(ContractSchedule::where('contract_id', $contract->id)->where('is_active', true)->count())->toBe(1);
});

it('has no dedicated timezone column on contract_schedules: the organization timezone is the single source of truth', function () {
    expect(Schema::hasColumn('contract_schedules', 'timezone'))->toBeFalse();
});
