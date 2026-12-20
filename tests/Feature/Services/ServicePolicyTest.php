<?php

use App\Enums\OrganizationRole;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\Service;
use App\Models\User;
use App\Support\TenantContext;

function makeMemberWithRoleForServices(Organization $organization, OrganizationRole $role): User
{
    $user = User::factory()->create();

    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $user->id,
        'role' => $role,
    ]);

    return $user;
}

beforeEach(function () {
    $this->organization = Organization::factory()->create();
    $this->owner = makeMemberWithRoleForServices($this->organization, OrganizationRole::Owner);
    $this->manager = makeMemberWithRoleForServices($this->organization, OrganizationRole::Manager);
    $this->employee = makeMemberWithRoleForServices($this->organization, OrganizationRole::Employee);

    app(TenantContext::class)->setOrganization($this->organization->id);

    $this->service = Service::factory()->create(['organization_id' => $this->organization->id]);
});

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('allows owner full access', function () {
    expect($this->owner->can('viewAny', Service::class))->toBeTrue()
        ->and($this->owner->can('view', $this->service))->toBeTrue()
        ->and($this->owner->can('create', Service::class))->toBeTrue()
        ->and($this->owner->can('update', $this->service))->toBeTrue()
        ->and($this->owner->can('deactivate', $this->service))->toBeTrue()
        ->and($this->owner->can('reactivate', $this->service))->toBeTrue();
});

it('allows manager to manage the catalogue (MANAGE, not FULL)', function () {
    expect($this->manager->can('viewAny', Service::class))->toBeTrue()
        ->and($this->manager->can('view', $this->service))->toBeTrue()
        ->and($this->manager->can('create', Service::class))->toBeTrue()
        ->and($this->manager->can('update', $this->service))->toBeTrue()
        ->and($this->manager->can('deactivate', $this->service))->toBeTrue()
        ->and($this->manager->can('reactivate', $this->service))->toBeTrue();
});

it('allows employee read-only access to the catalogue (unlike Customers, not scoped to Phase 7)', function () {
    expect($this->employee->can('viewAny', Service::class))->toBeTrue()
        ->and($this->employee->can('view', $this->service))->toBeTrue()
        ->and($this->employee->can('create', Service::class))->toBeFalse()
        ->and($this->employee->can('update', $this->service))->toBeFalse()
        ->and($this->employee->can('deactivate', $this->service))->toBeFalse()
        ->and($this->employee->can('reactivate', $this->service))->toBeFalse();
});

it('denies access to a service belonging to another organization even for an owner', function () {
    $otherOrganization = Organization::factory()->create();
    $otherService = Service::factory()->create(['organization_id' => $otherOrganization->id]);

    expect($this->owner->can('view', $otherService))->toBeFalse()
        ->and($this->owner->can('update', $otherService))->toBeFalse()
        ->and($this->owner->can('deactivate', $otherService))->toBeFalse();
});
