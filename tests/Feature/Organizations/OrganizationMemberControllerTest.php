<?php

use App\Enums\OrganizationRole;
use App\Models\Organization;
use App\Models\OrganizationInvitation;
use App\Models\OrganizationMember;
use App\Models\User;

function collaboratorUser(Organization $organization, OrganizationRole $role): User
{
    $user = User::factory()->create(['email_verified_at' => now()]);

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
    $this->owner = collaboratorUser($this->organization, OrganizationRole::Owner);
    $this->manager = collaboratorUser($this->organization, OrganizationRole::Manager);
    $this->employee = collaboratorUser($this->organization, OrganizationRole::Employee);
});

it('lets owner and manager view the collaborators page with real members and invitations', function () {
    $invitation = OrganizationInvitation::factory()->create([
        'organization_id' => $this->organization->id,
        'email' => 'pending@example.com',
    ]);

    foreach ([$this->owner, $this->manager] as $user) {
        $assetVersion = hash_file('xxh128', public_path('build/manifest.json'));

        $response = $this->actingAs($user)->get(route('organization.collaborators'), [
            'X-Inertia' => 'true',
            'X-Inertia-Version' => $assetVersion,
        ]);

        $response->assertOk();

        $page = $response->json();

        expect($page['component'])->toBe('organization/collaborators')
            ->and(collect($page['props']['members'])->pluck('user.id'))->toContain($this->owner->id, $this->manager->id, $this->employee->id)
            ->and(collect($page['props']['invitations'])->pluck('id'))->toContain($invitation->id);
    }
});

it('forbids an employee from viewing the collaborators page', function () {
    $this->actingAs($this->employee)->get(route('organization.collaborators'))->assertForbidden();
});

it('never lets its member list prop collide with the shared organization prop used by the sidebar', function () {
    // Régression ciblée (audit indépendant Phase 8) : ce contrôleur renvoyait auparavant sa
    // propre prop `organization` ({id, name} seulement), écrasant silencieusement la prop
    // partagée globale du même nom — rendant `role`/`canManageCollaborators` indisponibles pour
    // la sidebar précisément sur la page qui gère l'équipe.
    $assetVersion = hash_file('xxh128', public_path('build/manifest.json'));

    $response = $this->actingAs($this->owner)->get(route('organization.collaborators'), [
        'X-Inertia' => 'true',
        'X-Inertia-Version' => $assetVersion,
    ]);

    $page = $response->json();

    expect($page['props']['organization']['id'])->toBe($this->organization->id)
        ->and($page['props']['organization']['role'])->toBe('owner')
        ->and($page['props']['organization']['canManageCollaborators'])->toBeTrue()
        ->and($page['props'])->not->toHaveKey('role');
});

it('never exposes invitations or members belonging to another organization', function () {
    $otherOrganization = Organization::factory()->create();
    OrganizationInvitation::factory()->create(['organization_id' => $otherOrganization->id]);
    $otherMemberUser = collaboratorUser($otherOrganization, OrganizationRole::Owner);

    $assetVersion = hash_file('xxh128', public_path('build/manifest.json'));

    $response = $this->actingAs($this->owner)->get(route('organization.collaborators'), [
        'X-Inertia' => 'true',
        'X-Inertia-Version' => $assetVersion,
    ]);

    $page = $response->json();

    expect(collect($page['props']['members'])->pluck('user.id'))->not->toContain($otherMemberUser->id)
        ->and(collect($page['props']['invitations']))->toBeEmpty();
});
