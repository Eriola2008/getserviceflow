<?php

use App\Actions\OrganizationMembers\DeactivateOrganizationMember;
use App\Actions\OrganizationMembers\ReactivateOrganizationMember;
use App\Actions\OrganizationMembers\UpdateOrganizationMemberRole;
use App\Enums\OrganizationRole;
use App\Exceptions\OrganizationMembers\LastActiveOwnerException;
use App\Exceptions\OrganizationMembers\OrganizationNotActiveException;
use App\Models\ActivityLog;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Support\TenantContext;
use Illuminate\Auth\Access\AuthorizationException;

function makeCollaborator(Organization $organization, OrganizationRole $role, string $status = 'active'): array
{
    $user = User::factory()->create(['email_verified_at' => now()]);

    $member = OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $user->id,
        'role' => $role,
        'status' => $status,
    ]);

    return [$user, $member];
}

beforeEach(function () {
    $this->organization = Organization::factory()->create();
    [$this->ownerUser, $this->ownerMember] = makeCollaborator($this->organization, OrganizationRole::Owner);

    // Requis pour les assertions Policy directes (`$user->can(...)`) : les requêtes HTTP plus bas
    // résolvent déjà leur propre contexte via le middleware `tenant`, indépendamment de ceci.
    app(TenantContext::class)->setOrganization($this->organization->id);
});

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

// --- Actions (logique métier + transactions) ---

it('updates a member role via the action and logs it', function () {
    [, $managerMember] = makeCollaborator($this->organization, OrganizationRole::Manager);

    $updated = app(UpdateOrganizationMemberRole::class)->handle($managerMember, OrganizationRole::Employee, $this->ownerUser);

    expect($updated->role)->toBe(OrganizationRole::Employee)
        ->and(ActivityLog::where('action', 'member.role_updated')->where('subject_id', $managerMember->id)->exists())->toBeTrue();
});

it('refuses to demote the last active owner via the action', function () {
    app(UpdateOrganizationMemberRole::class)->handle($this->ownerMember, OrganizationRole::Manager, $this->ownerUser);
})->throws(LastActiveOwnerException::class);

it('allows demoting an owner when another active owner remains', function () {
    [, $secondOwnerMember] = makeCollaborator($this->organization, OrganizationRole::Owner);

    $updated = app(UpdateOrganizationMemberRole::class)->handle($this->ownerMember, OrganizationRole::Manager, $this->ownerUser);

    expect($updated->role)->toBe(OrganizationRole::Manager)
        ->and($secondOwnerMember->refresh()->role)->toBe(OrganizationRole::Owner);
});

it('refuses to deactivate the last active owner via the action', function () {
    app(DeactivateOrganizationMember::class)->handle($this->ownerMember, $this->ownerUser);
})->throws(LastActiveOwnerException::class);

it('deactivates a manager and logs it', function () {
    [, $managerMember] = makeCollaborator($this->organization, OrganizationRole::Manager);

    $updated = app(DeactivateOrganizationMember::class)->handle($managerMember, $this->ownerUser);

    expect($updated->status)->toBe('suspended')
        ->and(ActivityLog::where('action', 'member.deactivated')->where('subject_id', $managerMember->id)->exists())->toBeTrue();
});

it('deactivates an employee and logs it', function () {
    [, $employeeMember] = makeCollaborator($this->organization, OrganizationRole::Employee);

    $updated = app(DeactivateOrganizationMember::class)->handle($employeeMember, $this->ownerUser);

    expect($updated->status)->toBe('suspended')
        ->and(ActivityLog::where('action', 'member.deactivated')->where('subject_id', $employeeMember->id)->exists())->toBeTrue();
});

it('reactivates a suspended member when the organization is active', function () {
    [, $employeeMember] = makeCollaborator($this->organization, OrganizationRole::Employee, 'suspended');

    $updated = app(ReactivateOrganizationMember::class)->handle($employeeMember, $this->ownerUser);

    expect($updated->status)->toBe('active')
        ->and(ActivityLog::where('action', 'member.reactivated')->where('subject_id', $employeeMember->id)->exists())->toBeTrue();
});

it('re-verifies authorization under lock, independently of the last-owner rule', function () {
    // Défense en profondeur ajoutée après l'audit indépendant : même en appelant l'Action
    // directement avec un acteur qui n'a pas (ou plus) la standing requise, la transaction doit
    // refuser l'opération avec un message distinct de LastActiveOwnerException.
    [$managerUser] = makeCollaborator($this->organization, OrganizationRole::Manager);
    [, $employeeMember] = makeCollaborator($this->organization, OrganizationRole::Employee);

    app(UpdateOrganizationMemberRole::class)->handle($employeeMember, OrganizationRole::Manager, $managerUser);
})->throws(AuthorizationException::class);

it('refuses to reactivate a member of a suspended organization', function () {
    $suspendedOrg = Organization::factory()->suspended()->create();
    [$suspendedOwnerUser, $suspendedOwnerMember] = makeCollaborator($suspendedOrg, OrganizationRole::Owner);
    [, $employeeMember] = makeCollaborator($suspendedOrg, OrganizationRole::Employee, 'suspended');

    // Contexte tenant propre à cette organisation suspendue (distincte de celle de beforeEach) :
    // nécessaire pour que la revérification d'autorisation sous verrou résolve le bon rôle.
    app(TenantContext::class)->setOrganization($suspendedOrg->id);

    app(ReactivateOrganizationMember::class)->handle($employeeMember, $suspendedOwnerUser);
})->throws(OrganizationNotActiveException::class);

// --- Policy (autorisations) ---

it('only an owner may change a member role, never a manager or employee', function () {
    [$managerUser] = makeCollaborator($this->organization, OrganizationRole::Manager);
    [, $employeeMember] = makeCollaborator($this->organization, OrganizationRole::Employee);

    expect($this->ownerUser->can('updateRole', [$employeeMember, OrganizationRole::Manager]))->toBeTrue()
        ->and($managerUser->can('updateRole', [$employeeMember, OrganizationRole::Manager]))->toBeFalse();
});

it('a manager can deactivate an employee but never an owner', function () {
    [$managerUser] = makeCollaborator($this->organization, OrganizationRole::Manager);
    [, $employeeMember] = makeCollaborator($this->organization, OrganizationRole::Employee);

    expect($managerUser->can('deactivate', $employeeMember))->toBeTrue()
        ->and($managerUser->can('deactivate', $this->ownerMember))->toBeFalse();
});

it('the policy forbids reactivating or deactivating a member of a foreign organization', function () {
    $otherOrganization = Organization::factory()->create();
    [, $foreignMember] = makeCollaborator($otherOrganization, OrganizationRole::Employee);

    expect($this->ownerUser->can('deactivate', $foreignMember))->toBeFalse()
        ->and($this->ownerUser->can('reactivate', $foreignMember))->toBeFalse()
        ->and($this->ownerUser->can('updateRole', [$foreignMember, OrganizationRole::Manager]))->toBeFalse();
});

// --- HTTP (contrôleur + isolation inter-organisation) ---

it('allows the owner to change a role, deactivate and reactivate through HTTP', function () {
    [, $employeeMember] = makeCollaborator($this->organization, OrganizationRole::Employee);

    $this->actingAs($this->ownerUser)
        ->patch(route('organization-members.update-role', $employeeMember), ['role' => 'manager'])
        ->assertRedirect();
    expect($employeeMember->refresh()->role)->toBe(OrganizationRole::Manager);

    $this->actingAs($this->ownerUser)
        ->post(route('organization-members.deactivate', $employeeMember))
        ->assertRedirect();
    expect($employeeMember->refresh()->status)->toBe('suspended');

    $this->actingAs($this->ownerUser)
        ->post(route('organization-members.reactivate', $employeeMember))
        ->assertRedirect();
    expect($employeeMember->refresh()->status)->toBe('active');
});

it('rejects owner as a role target at the validation layer, even for an owner actor', function () {
    [, $employeeMember] = makeCollaborator($this->organization, OrganizationRole::Employee);

    $this->actingAs($this->ownerUser)
        ->patch(route('organization-members.update-role', $employeeMember), ['role' => 'owner'])
        ->assertSessionHasErrors('role');

    expect($employeeMember->refresh()->role)->toBe(OrganizationRole::Employee);
});

it('forbids an employee from any role or status change via HTTP', function () {
    [$employeeUser, $employeeMember] = makeCollaborator($this->organization, OrganizationRole::Employee);
    [, $anotherEmployee] = makeCollaborator($this->organization, OrganizationRole::Employee);

    $this->actingAs($employeeUser)
        ->patch(route('organization-members.update-role', $anotherEmployee), ['role' => 'manager'])
        ->assertForbidden();

    $this->actingAs($employeeUser)
        ->post(route('organization-members.deactivate', $anotherEmployee))
        ->assertForbidden();
});

it('blocks demoting or deactivating the last owner through HTTP, with no partial state change', function () {
    // La Policy bloque déjà ceci en amont (403) avant même d'atteindre l'Action — la protection
    // transactionnelle de l'Action (testée directement plus haut, hors Policy) est la défense en
    // profondeur pour le cas concurrent, pas le chemin emprunté par cette requête séquentielle.
    $this->actingAs($this->ownerUser)
        ->patch(route('organization-members.update-role', $this->ownerMember), ['role' => 'manager'])
        ->assertForbidden();

    $this->actingAs($this->ownerUser)
        ->post(route('organization-members.deactivate', $this->ownerMember))
        ->assertForbidden();

    expect($this->ownerMember->refresh()->role)->toBe(OrganizationRole::Owner)
        ->and($this->ownerMember->refresh()->status)->toBe('active');
});

it('cannot manage a member belonging to a different organization even by guessing its id', function () {
    // OrganizationMember n'a volontairement aucun Global Scope (évite la dépendance circulaire
    // avec la résolution du TenantContext, cf. BelongsToOrganization) : la protection vient donc
    // de la Policy (403), pas de l'invisibilité de la ligne (404) — même comportement que
    // OrganizationIsolationTest.
    $otherOrganization = Organization::factory()->create();
    [, $foreignMember] = makeCollaborator($otherOrganization, OrganizationRole::Employee);

    $this->actingAs($this->ownerUser)
        ->post(route('organization-members.deactivate', $foreignMember))
        ->assertForbidden();

    expect($foreignMember->refresh()->status)->toBe('active');
});
