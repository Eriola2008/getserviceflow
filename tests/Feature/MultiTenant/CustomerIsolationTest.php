<?php

use App\Models\Customer;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Support\TenantContext;

function makeOrganizationWithOwnerForCustomers(string $name): array
{
    $organization = Organization::factory()->create(['name' => $name]);
    $user = User::factory()->create();

    $member = OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $user->id,
    ]);

    return [$organization, $user, $member];
}

beforeEach(function () {
    [$this->orgA, $this->ownerA, $this->memberA] = makeOrganizationWithOwnerForCustomers('Customers Org A');
    [$this->orgB, $this->ownerB, $this->memberB] = makeOrganizationWithOwnerForCustomers('Customers Org B');

    $this->customerA = Customer::factory()->create([
        'organization_id' => $this->orgA->id,
        'name' => 'Client A',
    ]);

    $this->customerB = Customer::factory()->create([
        'organization_id' => $this->orgB->id,
        'name' => 'Client B',
    ]);
});

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('fails closed when no tenant context is resolved: no customer is returned', function () {
    app(TenantContext::class)->markUnresolved();

    expect(Customer::count())->toBe(0);
});

it('returns only the active organization customers when context is resolved', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);

    $customers = Customer::all();

    expect($customers)->toHaveCount(1)
        ->and($customers->first()->id)->toBe($this->customerA->id);
});

it('cannot find another organization customer by direct identifier', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);

    expect(Customer::find($this->customerB->id))->toBeNull();
});

it('policy denies viewing another organization customer even with a correct id', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);

    expect($this->ownerA->can('view', $this->customerB))->toBeFalse();
});

it('switching context between two simulated requests never leaks the previous organization', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);
    expect(Customer::all()->pluck('id'))->toEqual(collect([$this->customerA->id]));

    app(TenantContext::class)->markUnresolved();

    app(TenantContext::class)->setOrganization($this->orgB->id);
    expect(Customer::all()->pluck('id'))->toEqual(collect([$this->customerB->id]));
});

it('http requests cannot access another organization customer via its route', function () {
    $this->actingAs($this->ownerA);
    session(['current_organization_id' => $this->orgA->id]);

    $this->get(route('customers.edit', $this->customerB))->assertNotFound();
});
