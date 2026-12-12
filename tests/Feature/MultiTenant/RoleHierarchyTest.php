<?php

use App\Enums\OrganizationRole;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Policies\OrganizationMemberPolicy;
use App\Support\TenantContext;

beforeEach(function () {
    $this->policy = new OrganizationMemberPolicy;
    $this->organization = Organization::factory()->create();
});

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

function asActingMember(Organization $organization, User $user, OrganizationRole $role): OrganizationMember
{
    $member = OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $user->id,
        'role' => $role,
    ]);

    app(TenantContext::class)->setOrganization($organization->id);

    return $member;
}

it('prevents demoting the last active owner', function () {
    $ownerUser = User::factory()->create();
    $owner = asActingMember($this->organization, $ownerUser, OrganizationRole::Owner);

    expect($this->policy->updateRole($ownerUser, $owner, OrganizationRole::Manager))->toBeFalse();
});

it('allows demoting an owner when another active owner remains', function () {
    $ownerUser = User::factory()->create();
    $owner = asActingMember($this->organization, $ownerUser, OrganizationRole::Owner);

    $secondOwnerUser = User::factory()->create();
    OrganizationMember::factory()->create([
        'organization_id' => $this->organization->id,
        'user_id' => $secondOwnerUser->id,
        'role' => OrganizationRole::Owner,
    ]);

    expect($this->policy->updateRole($ownerUser, $owner, OrganizationRole::Manager))->toBeTrue();
});

it('prevents deactivating the last active owner', function () {
    $ownerUser = User::factory()->create();
    $owner = asActingMember($this->organization, $ownerUser, OrganizationRole::Owner);

    expect($this->policy->deactivate($ownerUser, $owner))->toBeFalse();
});

it('forbids self-elevation: an employee can never update a role, even their own', function () {
    $employeeUser = User::factory()->create();
    $employee = asActingMember($this->organization, $employeeUser, OrganizationRole::Employee);

    expect($this->policy->updateRole($employeeUser, $employee, OrganizationRole::Owner))->toBeFalse();
});

it('forbids self-elevation: a manager can never update a role, even their own', function () {
    $managerUser = User::factory()->create();
    $manager = asActingMember($this->organization, $managerUser, OrganizationRole::Manager);

    expect($this->policy->updateRole($managerUser, $manager, OrganizationRole::Owner))->toBeFalse();
});

it('only an owner may invite new members', function () {
    $employeeUser = User::factory()->create();
    asActingMember($this->organization, $employeeUser, OrganizationRole::Employee);
    expect($this->policy->invite($employeeUser))->toBeFalse();

    $managerUser = User::factory()->create();
    asActingMember($this->organization, $managerUser, OrganizationRole::Manager);
    expect($this->policy->invite($managerUser))->toBeTrue();

    $ownerUser = User::factory()->create();
    asActingMember($this->organization, $ownerUser, OrganizationRole::Owner);
    expect($this->policy->invite($ownerUser))->toBeTrue();
});

it('an employee cannot deactivate anyone', function () {
    $employeeUser = User::factory()->create();
    asActingMember($this->organization, $employeeUser, OrganizationRole::Employee);

    $otherEmployeeUser = User::factory()->create();
    $otherEmployee = OrganizationMember::factory()->create([
        'organization_id' => $this->organization->id,
        'user_id' => $otherEmployeeUser->id,
        'role' => OrganizationRole::Employee,
    ]);

    expect($this->policy->deactivate($employeeUser, $otherEmployee))->toBeFalse();
});
