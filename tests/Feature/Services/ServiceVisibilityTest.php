<?php

use App\Enums\ServiceVisibility;
use App\Models\Customer;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\Service;
use App\Models\User;
use App\Support\TenantContext;

function makeOwnerWithCustomersForServiceVisibility(int $customerCount = 2): array
{
    $organization = Organization::factory()->create();
    $owner = User::factory()->create(['email_verified_at' => now()]);

    OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
    ]);

    $customers = Customer::factory()->count($customerCount)->create(['organization_id' => $organization->id]);

    return [$organization, $owner, $customers];
}

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('creates a service visible to all customers by default', function () {
    [, $owner, $customers] = makeOwnerWithCustomersForServiceVisibility();

    $this->actingAs($owner)->post(route('services.store'), [
        'name' => 'Deep clean',
        'default_price' => 100,
        'default_tax_rate' => 20,
        'currency' => 'EUR',
        'estimated_duration_minutes' => 60,
        'visibility' => 'all',
    ])->assertRedirect(route('services.index'));

    $service = Service::where('name', 'Deep clean')->first();

    expect($service->visibility)->toBe(ServiceVisibility::All)
        ->and($service->customers)->toHaveCount(0);

    foreach ($customers as $customer) {
        expect($service->isVisibleToCustomer($customer))->toBeTrue();
    }
});

it('requires at least the customer_ids field when targeting specific customers', function () {
    [, $owner] = makeOwnerWithCustomersForServiceVisibility();

    $this->actingAs($owner)->post(route('services.store'), [
        'name' => 'VIP clean',
        'default_price' => 100,
        'default_tax_rate' => 20,
        'currency' => 'EUR',
        'estimated_duration_minutes' => 60,
        'visibility' => 'specific',
    ])->assertSessionHasErrors(['customer_ids']);

    expect(Service::where('name', 'VIP clean')->exists())->toBeFalse();
});

it('creates a service visible only to the hand-picked customers', function () {
    [, $owner, $customers] = makeOwnerWithCustomersForServiceVisibility(3);
    [$targeted, $alsoTargeted, $excluded] = $customers;

    $this->actingAs($owner)->post(route('services.store'), [
        'name' => 'VIP clean',
        'default_price' => 100,
        'default_tax_rate' => 20,
        'currency' => 'EUR',
        'estimated_duration_minutes' => 60,
        'visibility' => 'specific',
        'customer_ids' => [$targeted->id, $alsoTargeted->id],
    ])->assertRedirect(route('services.index'));

    $service = Service::where('name', 'VIP clean')->first();

    expect($service->isVisibleToCustomer($targeted))->toBeTrue()
        ->and($service->isVisibleToCustomer($alsoTargeted))->toBeTrue()
        ->and($service->isVisibleToCustomer($excluded))->toBeFalse();

    expect(Service::query()->visibleTo($targeted)->whereKey($service->id)->exists())->toBeTrue()
        ->and(Service::query()->visibleTo($excluded)->whereKey($service->id)->exists())->toBeFalse();
});

it('clears targeting when visibility is switched back to all', function () {
    [$organization, $owner, $customers] = makeOwnerWithCustomersForServiceVisibility(2);
    [$targeted, $other] = $customers;

    $service = Service::factory()->specificTo($targeted)->create(['organization_id' => $organization->id]);

    app(TenantContext::class)->setOrganization($organization->id);

    expect($service->customers)->toHaveCount(1);

    $this->actingAs($owner)->patch(route('services.update', $service), [
        'name' => $service->name,
        'default_price' => $service->default_price,
        'default_tax_rate' => $service->default_tax_rate,
        'currency' => $service->currency,
        'estimated_duration_minutes' => $service->estimated_duration_minutes,
        'visibility' => 'all',
    ])->assertRedirect(route('services.index'));

    expect($service->refresh()->customers)->toHaveCount(0)
        ->and($service->isVisibleToCustomer($other))->toBeTrue();
});

it('never leaks a specific-visibility service to a customer in another organization', function () {
    [, , $customersOrgA] = makeOwnerWithCustomersForServiceVisibility(1);
    [$organizationB, , $customersOrgB] = makeOwnerWithCustomersForServiceVisibility(1);

    $customerA = $customersOrgA->first();
    $customerB = $customersOrgB->first();

    $serviceB = Service::factory()->specificTo($customerB)->create(['organization_id' => $organizationB->id]);

    app(TenantContext::class)->setOrganization($organizationB->id);

    expect($serviceB->isVisibleToCustomer($customerA))->toBeFalse()
        ->and(Service::query()->visibleTo($customerA)->whereKey($serviceB->id)->exists())->toBeFalse();
});
