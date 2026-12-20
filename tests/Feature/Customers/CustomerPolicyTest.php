<?php

use App\Enums\OrganizationRole;
use App\Models\Customer;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Support\TenantContext;

function makeMemberWithRoleForCustomers(Organization $organization, OrganizationRole $role): User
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
    $this->owner = makeMemberWithRoleForCustomers($this->organization, OrganizationRole::Owner);
    $this->manager = makeMemberWithRoleForCustomers($this->organization, OrganizationRole::Manager);
    $this->employee = makeMemberWithRoleForCustomers($this->organization, OrganizationRole::Employee);

    app(TenantContext::class)->setOrganization($this->organization->id);

    $this->customer = Customer::factory()->create(['organization_id' => $this->organization->id]);
});

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('allows owner full access', function () {
    expect($this->owner->can('viewAny', Customer::class))->toBeTrue()
        ->and($this->owner->can('view', $this->customer))->toBeTrue()
        ->and($this->owner->can('create', Customer::class))->toBeTrue()
        ->and($this->owner->can('update', $this->customer))->toBeTrue()
        ->and($this->owner->can('archive', $this->customer))->toBeTrue()
        ->and($this->owner->can('restore', $this->customer))->toBeTrue();
});

it('allows manager full access', function () {
    expect($this->manager->can('viewAny', Customer::class))->toBeTrue()
        ->and($this->manager->can('view', $this->customer))->toBeTrue()
        ->and($this->manager->can('create', Customer::class))->toBeTrue()
        ->and($this->manager->can('update', $this->customer))->toBeTrue()
        ->and($this->manager->can('archive', $this->customer))->toBeTrue()
        ->and($this->manager->can('restore', $this->customer))->toBeTrue();
});

it('denies employee any access in V1 (no appointments module yet)', function () {
    expect($this->employee->can('viewAny', Customer::class))->toBeFalse()
        ->and($this->employee->can('view', $this->customer))->toBeFalse()
        ->and($this->employee->can('create', Customer::class))->toBeFalse()
        ->and($this->employee->can('update', $this->customer))->toBeFalse()
        ->and($this->employee->can('archive', $this->customer))->toBeFalse()
        ->and($this->employee->can('restore', $this->customer))->toBeFalse();
});
