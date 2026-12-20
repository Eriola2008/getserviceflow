<?php

use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\Service;
use App\Models\User;
use App\Support\TenantContext;

function makeOrganizationWithOwnerForServices(string $name): array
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
    [$this->orgA, $this->ownerA, $this->memberA] = makeOrganizationWithOwnerForServices('Services Org A');
    [$this->orgB, $this->ownerB, $this->memberB] = makeOrganizationWithOwnerForServices('Services Org B');

    $this->serviceA = Service::factory()->create([
        'organization_id' => $this->orgA->id,
        'name' => 'Service A',
    ]);

    $this->serviceB = Service::factory()->create([
        'organization_id' => $this->orgB->id,
        'name' => 'Service B',
    ]);
});

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('fails closed when no tenant context is resolved: no service is returned', function () {
    app(TenantContext::class)->markUnresolved();

    expect(Service::count())->toBe(0);
});

it('returns only the active organization services when context is resolved', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);

    $services = Service::all();

    expect($services)->toHaveCount(1)
        ->and($services->first()->id)->toBe($this->serviceA->id);
});

it('cannot find another organization service by direct identifier', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);

    expect(Service::find($this->serviceB->id))->toBeNull();
});

it('policy denies viewing another organization service even with a correct id', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);

    expect($this->ownerA->can('view', $this->serviceB))->toBeFalse();
});

it('switching context between two simulated requests never leaks the previous organization', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);
    expect(Service::all()->pluck('id'))->toEqual(collect([$this->serviceA->id]));

    app(TenantContext::class)->markUnresolved();

    app(TenantContext::class)->setOrganization($this->orgB->id);
    expect(Service::all()->pluck('id'))->toEqual(collect([$this->serviceB->id]));
});

it('http requests cannot access another organization service via its route', function () {
    $this->actingAs($this->ownerA);
    session(['current_organization_id' => $this->orgA->id]);

    $this->get(route('services.edit', $this->serviceB))->assertNotFound();
});
