<?php

use App\Enums\OrganizationRole;
use App\Models\Organization;
use App\Models\OrganizationInvitation;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Support\TenantContext;

function memberWithInvitationRole(Organization $organization, OrganizationRole $role): User
{
    $user = User::factory()->create();

    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $user->id,
        'role' => $role,
        'status' => 'active',
    ]);

    return $user;
}

beforeEach(function () {
    $this->organization = Organization::factory()->create();
    $this->ownerUser = memberWithInvitationRole($this->organization, OrganizationRole::Owner);
    $this->managerUser = memberWithInvitationRole($this->organization, OrganizationRole::Manager);
    $this->employeeUser = memberWithInvitationRole($this->organization, OrganizationRole::Employee);

    app(TenantContext::class)->setOrganization($this->organization->id);

    $this->invitation = OrganizationInvitation::factory()->create([
        'organization_id' => $this->organization->id,
    ]);
});

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('allows owner and manager to view, create, resend and revoke invitations', function () {
    foreach ([$this->ownerUser, $this->managerUser] as $user) {
        expect($user->can('viewAny', OrganizationInvitation::class))->toBeTrue()
            ->and($user->can('create', OrganizationInvitation::class))->toBeTrue()
            ->and($user->can('view', $this->invitation))->toBeTrue()
            ->and($user->can('resend', $this->invitation))->toBeTrue()
            ->and($user->can('revoke', $this->invitation))->toBeTrue();
    }
});

it('forbids an employee from any invitation management ability', function () {
    expect($this->employeeUser->can('viewAny', OrganizationInvitation::class))->toBeFalse()
        ->and($this->employeeUser->can('create', OrganizationInvitation::class))->toBeFalse()
        ->and($this->employeeUser->can('view', $this->invitation))->toBeFalse()
        ->and($this->employeeUser->can('resend', $this->invitation))->toBeFalse()
        ->and($this->employeeUser->can('revoke', $this->invitation))->toBeFalse();
});

it('forbids an owner of another organization from managing this invitation', function () {
    $otherOrganization = Organization::factory()->create();
    $otherOwnerUser = memberWithInvitationRole($otherOrganization, OrganizationRole::Owner);

    app(TenantContext::class)->setOrganization($otherOrganization->id);

    expect($otherOwnerUser->can('view', $this->invitation))->toBeFalse()
        ->and($otherOwnerUser->can('resend', $this->invitation))->toBeFalse()
        ->and($otherOwnerUser->can('revoke', $this->invitation))->toBeFalse();
});
