<?php

use App\Enums\OrganizationRole;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Support\TenantContext;

/**
 * Correction de la vulnérabilité confirmée lors de la revue indépendante de Phase 7 :
 * OrganizationMemberPolicy::viewAny()/view() acceptaient à tort le rôle Employee
 * (04_SECURITY_AND_PERMISSIONS.md §3.1 : « Membres & rôles » = NONE pour Employee).
 * Ces tests doivent échouer si cette régression est réintroduite.
 */
function createMemberWithRole(Organization $organization, OrganizationRole $role): array
{
    $user = User::factory()->create();

    $member = OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $user->id,
        'role' => $role,
        'status' => 'active',
    ]);

    return [$user, $member];
}

beforeEach(function () {
    $this->organization = Organization::factory()->create();
    [$this->ownerUser, $this->ownerMember] = createMemberWithRole($this->organization, OrganizationRole::Owner);
    [$this->managerUser, $this->managerMember] = createMemberWithRole($this->organization, OrganizationRole::Manager);
    [$this->employeeUser, $this->employeeMember] = createMemberWithRole($this->organization, OrganizationRole::Employee);

    app(TenantContext::class)->setOrganization($this->organization->id);
});

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('allows an owner to view the member list and member details', function () {
    expect($this->ownerUser->can('viewAny', OrganizationMember::class))->toBeTrue()
        ->and($this->ownerUser->can('view', $this->managerMember))->toBeTrue()
        ->and($this->ownerUser->can('view', $this->employeeMember))->toBeTrue();
});

it('allows a manager to view the member list and member details', function () {
    expect($this->managerUser->can('viewAny', OrganizationMember::class))->toBeTrue()
        ->and($this->managerUser->can('view', $this->ownerMember))->toBeTrue()
        ->and($this->managerUser->can('view', $this->employeeMember))->toBeTrue();
});

it('forbids an employee from viewing the member list', function () {
    expect($this->employeeUser->can('viewAny', OrganizationMember::class))->toBeFalse();
});

it('forbids an employee from viewing any member detail, including their own', function () {
    expect($this->employeeUser->can('view', $this->ownerMember))->toBeFalse()
        ->and($this->employeeUser->can('view', $this->managerMember))->toBeFalse()
        ->and($this->employeeUser->can('view', $this->employeeMember))->toBeFalse();
});

it('forbids a member of another organization from viewing these members at all', function () {
    $otherOrganization = Organization::factory()->create();
    [$otherOwnerUser] = createMemberWithRole($otherOrganization, OrganizationRole::Owner);

    app(TenantContext::class)->setOrganization($otherOrganization->id);

    expect($otherOwnerUser->can('view', $this->ownerMember))->toBeFalse()
        ->and($otherOwnerUser->can('view', $this->managerMember))->toBeFalse()
        ->and($otherOwnerUser->can('view', $this->employeeMember))->toBeFalse();
});
