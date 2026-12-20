<?php

use App\Enums\OrganizationRole;
use App\Models\Contract;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Support\TenantContext;

function makeMemberWithRoleForContracts(Organization $organization, OrganizationRole $role): User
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
    $this->owner = makeMemberWithRoleForContracts($this->organization, OrganizationRole::Owner);
    $this->manager = makeMemberWithRoleForContracts($this->organization, OrganizationRole::Manager);
    $this->employee = makeMemberWithRoleForContracts($this->organization, OrganizationRole::Employee);

    app(TenantContext::class)->setOrganization($this->organization->id);

    $this->contract = Contract::factory()->create(['organization_id' => $this->organization->id]);
});

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('allows owner full access including status transitions', function () {
    expect($this->owner->can('viewAny', Contract::class))->toBeTrue()
        ->and($this->owner->can('view', $this->contract))->toBeTrue()
        ->and($this->owner->can('create', Contract::class))->toBeTrue()
        ->and($this->owner->can('update', $this->contract))->toBeTrue()
        ->and($this->owner->can('updateStatus', $this->contract))->toBeTrue();
});

it('allows manager full access including status transitions', function () {
    expect($this->manager->can('viewAny', Contract::class))->toBeTrue()
        ->and($this->manager->can('view', $this->contract))->toBeTrue()
        ->and($this->manager->can('create', Contract::class))->toBeTrue()
        ->and($this->manager->can('update', $this->contract))->toBeTrue()
        ->and($this->manager->can('updateStatus', $this->contract))->toBeTrue();
});

it('denies employee any access to the contracts module (no appointments-based scoping, unlike Customers/Services)', function () {
    expect($this->employee->can('viewAny', Contract::class))->toBeFalse()
        ->and($this->employee->can('view', $this->contract))->toBeFalse()
        ->and($this->employee->can('create', Contract::class))->toBeFalse()
        ->and($this->employee->can('update', $this->contract))->toBeFalse()
        ->and($this->employee->can('updateStatus', $this->contract))->toBeFalse();
});

it('denies access to a contract belonging to another organization even for an owner', function () {
    $otherOrganization = Organization::factory()->create();
    $otherContract = Contract::factory()->create(['organization_id' => $otherOrganization->id]);

    expect($this->owner->can('view', $otherContract))->toBeFalse()
        ->and($this->owner->can('update', $otherContract))->toBeFalse()
        ->and($this->owner->can('updateStatus', $otherContract))->toBeFalse();
});
