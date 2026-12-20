<?php

use App\Enums\OrganizationRole;
use App\Models\Checklist;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Support\TenantContext;

function makeMemberWithRoleForChecklists(Organization $organization, OrganizationRole $role): User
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
    $this->owner = makeMemberWithRoleForChecklists($this->organization, OrganizationRole::Owner);
    $this->manager = makeMemberWithRoleForChecklists($this->organization, OrganizationRole::Manager);
    $this->employee = makeMemberWithRoleForChecklists($this->organization, OrganizationRole::Employee);

    app(TenantContext::class)->setOrganization($this->organization->id);

    $this->checklist = Checklist::factory()->create(['organization_id' => $this->organization->id]);
});

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('allows owner full access', function () {
    expect($this->owner->can('viewAny', Checklist::class))->toBeTrue()
        ->and($this->owner->can('view', $this->checklist))->toBeTrue()
        ->and($this->owner->can('create', Checklist::class))->toBeTrue()
        ->and($this->owner->can('update', $this->checklist))->toBeTrue()
        ->and($this->owner->can('deactivate', $this->checklist))->toBeTrue()
        ->and($this->owner->can('reactivate', $this->checklist))->toBeTrue();
});

it('allows manager to manage the catalogue (MANAGE, not FULL)', function () {
    expect($this->manager->can('viewAny', Checklist::class))->toBeTrue()
        ->and($this->manager->can('view', $this->checklist))->toBeTrue()
        ->and($this->manager->can('create', Checklist::class))->toBeTrue()
        ->and($this->manager->can('update', $this->checklist))->toBeTrue()
        ->and($this->manager->can('deactivate', $this->checklist))->toBeTrue()
        ->and($this->manager->can('reactivate', $this->checklist))->toBeTrue();
});

it('allows employee read-only access to the catalogue', function () {
    expect($this->employee->can('viewAny', Checklist::class))->toBeTrue()
        ->and($this->employee->can('view', $this->checklist))->toBeTrue()
        ->and($this->employee->can('create', Checklist::class))->toBeFalse()
        ->and($this->employee->can('update', $this->checklist))->toBeFalse()
        ->and($this->employee->can('deactivate', $this->checklist))->toBeFalse()
        ->and($this->employee->can('reactivate', $this->checklist))->toBeFalse();
});

it('denies access to a checklist belonging to another organization even for an owner', function () {
    $otherOrganization = Organization::factory()->create();
    $otherChecklist = Checklist::factory()->create(['organization_id' => $otherOrganization->id]);

    expect($this->owner->can('view', $otherChecklist))->toBeFalse()
        ->and($this->owner->can('update', $otherChecklist))->toBeFalse()
        ->and($this->owner->can('deactivate', $otherChecklist))->toBeFalse();
});
