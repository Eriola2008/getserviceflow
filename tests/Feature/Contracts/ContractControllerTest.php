<?php

use App\Enums\OrganizationRole;
use App\Models\ActivityLog;
use App\Models\Contract;
use App\Models\Customer;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\Service;
use App\Models\User;
use App\Support\TenantContext;

/**
 * @return array{0: Organization, 1: User, 2: Customer, 3: Service}
 */
function makeOwnerWithCustomerAndServiceForContracts(): array
{
    $organization = Organization::factory()->create();
    $user = User::factory()->create(['email_verified_at' => now()]);

    OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $user->id,
    ]);

    $customer = Customer::factory()->create(['organization_id' => $organization->id]);
    $service = Service::factory()->create(['organization_id' => $organization->id, 'default_price' => 100, 'default_tax_rate' => 20, 'currency' => 'EUR']);

    return [$organization, $user, $customer, $service];
}

/**
 * @return array<string, mixed>
 */
function validContractPayload(Customer $customer, Service $service): array
{
    return [
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'title' => 'Contrat de test',
        'unit_price' => 100,
        'tax_rate' => 20,
        'currency' => 'EUR',
        'start_date' => '2026-01-01',
        'schedule' => [
            'frequency' => 'weekly',
            'recurrence_rule' => ['interval' => 1, 'days_of_week' => [1, 3]],
            'start_date' => '2026-01-01',
            'start_time' => '09:00',
        ],
    ];
}

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('lists contracts scoped to the active organization', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForContracts();
    [$otherOrganization, , $otherCustomer, $otherService] = makeOwnerWithCustomerAndServiceForContracts();

    Contract::factory()->create(['organization_id' => $organization->id, 'customer_id' => $customer->id, 'service_id' => $service->id, 'title' => 'Mine']);
    Contract::factory()->create(['organization_id' => $otherOrganization->id, 'customer_id' => $otherCustomer->id, 'service_id' => $otherService->id, 'title' => 'Not mine']);

    $this->actingAs($owner)->get(route('contracts.index'))->assertInertia(fn ($page) => $page
        ->component('contracts/index')
        ->has('contracts.data', 1)
        ->where('contracts.data.0.title', 'Mine')
    );
});

it('creates a contract with its recurrence schedule and logs the activity', function () {
    [, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForContracts();

    $response = $this->actingAs($owner)->post(route('contracts.store'), validContractPayload($customer, $service));

    $response->assertRedirect(route('contracts.index'));

    $contract = Contract::where('title', 'Contrat de test')->first();

    expect($contract)->not->toBeNull()
        ->and($contract->status->value)->toBe('active')
        ->and((float) $contract->unit_price)->toBe(100.0)
        ->and($contract->activeSchedule()->first())->not->toBeNull()
        ->and($contract->activeSchedule()->first()->frequency->value)->toBe('weekly')
        ->and(ActivityLog::where('action', 'contract.created')->where('subject_id', $contract->id)->exists())->toBeTrue();
});

it('rejects a contract referencing a customer from another organization with a 422, never a raw SQL error', function () {
    [, $owner, , $service] = makeOwnerWithCustomerAndServiceForContracts();
    [, , $foreignCustomer] = makeOwnerWithCustomerAndServiceForContracts();

    $payload = validContractPayload($foreignCustomer, $service);

    $response = $this->actingAs($owner)->post(route('contracts.store'), $payload);

    $response->assertSessionHasErrors(['customer_id']);
    expect(Contract::count())->toBe(0);
});

it('rejects a contract referencing a service from another organization with a 422, never a raw SQL error', function () {
    [, $owner, $customer] = makeOwnerWithCustomerAndServiceForContracts();
    [, , , $foreignService] = makeOwnerWithCustomerAndServiceForContracts();

    $payload = validContractPayload($customer, $foreignService);

    $response = $this->actingAs($owner)->post(route('contracts.store'), $payload);

    $response->assertSessionHasErrors(['service_id']);
    expect(Contract::count())->toBe(0);
});

it('rejects a contract referencing an inactive service', function () {
    [$organization, $owner, $customer] = makeOwnerWithCustomerAndServiceForContracts();
    $inactiveService = Service::factory()->inactive()->create(['organization_id' => $organization->id]);

    $this->actingAs($owner)
        ->post(route('contracts.store'), validContractPayload($customer, $inactiveService))
        ->assertSessionHasErrors(['service_id']);

    expect(Contract::count())->toBe(0);
});

it('rejects invalid recurrence rule shapes', function () {
    [, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForContracts();

    $payload = validContractPayload($customer, $service);
    $payload['schedule']['recurrence_rule'] = ['interval' => 1]; // manque days_of_week pour weekly

    $this->actingAs($owner)->post(route('contracts.store'), $payload)
        ->assertSessionHasErrors(['schedule.recurrence_rule']);

    expect(Contract::count())->toBe(0);
});

it('updates a contract and edits the active schedule in place (no second schedule row)', function () {
    [, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForContracts();

    $this->actingAs($owner)->post(route('contracts.store'), validContractPayload($customer, $service));
    $contract = Contract::where('title', 'Contrat de test')->first();

    $payload = [
        'title' => 'Contrat renommé',
        'unit_price' => 120,
        'tax_rate' => 20,
        'currency' => 'EUR',
        'start_date' => '2026-01-01',
        'schedule' => [
            'frequency' => 'monthly',
            'recurrence_rule' => ['interval' => 1, 'day_of_month' => 15],
            'start_date' => '2026-01-01',
            'start_time' => '10:00',
        ],
    ];

    $this->actingAs($owner)->patch(route('contracts.update', $contract), $payload)->assertRedirect(route('contracts.index'));

    $contract->refresh();

    expect($contract->title)->toBe('Contrat renommé')
        ->and((float) $contract->unit_price)->toBe(120.0)
        ->and($contract->schedules()->count())->toBe(1)
        ->and($contract->activeSchedule()->first()->frequency->value)->toBe('monthly');
});

it('does not allow changing the catalogue price to retroactively affect an existing contract', function () {
    [, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForContracts();

    $this->actingAs($owner)->post(route('contracts.store'), validContractPayload($customer, $service));
    $contract = Contract::where('title', 'Contrat de test')->first();

    $service->update(['default_price' => 999, 'default_tax_rate' => 5, 'currency' => 'USD']);

    expect($contract->refresh()->unit_price)->toEqual('100.00')
        ->and($contract->tax_rate)->toEqual('20.00')
        ->and($contract->currency)->toBe('EUR');
});

it('transitions a contract through pause, resume, end and rejects further transitions once terminal', function () {
    [, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForContracts();

    $this->actingAs($owner)->post(route('contracts.store'), validContractPayload($customer, $service));
    $contract = Contract::where('title', 'Contrat de test')->first();

    $this->actingAs($owner)->post(route('contracts.pause', $contract))->assertRedirect();
    expect($contract->refresh()->status->value)->toBe('paused');

    $this->actingAs($owner)->post(route('contracts.resume', $contract))->assertRedirect();
    expect($contract->refresh()->status->value)->toBe('active');

    $this->actingAs($owner)->post(route('contracts.end', $contract))->assertRedirect();
    expect($contract->refresh()->status->value)->toBe('ended')
        ->and($contract->end_date)->not->toBeNull();

    // Statut terminal : toute transition ultérieure échoue silencieusement (toast d'erreur, pas
    // d'exception non gérée) et le statut reste inchangé.
    $this->actingAs($owner)->post(route('contracts.resume', $contract))->assertRedirect();
    expect($contract->refresh()->status->value)->toBe('ended');

    $this->actingAs($owner)->post(route('contracts.cancel', $contract))->assertRedirect();
    expect($contract->refresh()->status->value)->toBe('ended');
});

it('cancels an active contract directly', function () {
    [, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForContracts();

    $this->actingAs($owner)->post(route('contracts.store'), validContractPayload($customer, $service));
    $contract = Contract::where('title', 'Contrat de test')->first();

    $this->actingAs($owner)->post(route('contracts.cancel', $contract))->assertRedirect();

    expect($contract->refresh()->status->value)->toBe('cancelled');
});

it('denies employees any access to the contracts module', function () {
    [$organization, , $customer, $service] = makeOwnerWithCustomerAndServiceForContracts();
    $employeeUser = User::factory()->create(['email_verified_at' => now()]);

    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $employeeUser->id,
        'role' => OrganizationRole::Employee,
    ]);

    $this->actingAs($employeeUser)->get(route('contracts.index'))->assertForbidden();
    $this->actingAs($employeeUser)->get(route('contracts.create'))->assertForbidden();
    $this->actingAs($employeeUser)->post(route('contracts.store'), validContractPayload($customer, $service))->assertForbidden();

    expect(Contract::count())->toBe(0);
});

it('requires authentication to access the contracts module', function () {
    $this->get(route('contracts.index'))->assertRedirect(route('login'));
});
