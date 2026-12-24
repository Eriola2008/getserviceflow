<?php

use App\Enums\OrganizationRole;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\User;

function memberUserForOrganization(Organization $organization, OrganizationRole $role): User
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
    $this->organization = Organization::factory()->create([
        'name' => 'Nettoyage Pro',
        'email' => 'contact@nettoyagepro.test',
    ]);
    $this->owner = memberUserForOrganization($this->organization, OrganizationRole::Owner);
    $this->manager = memberUserForOrganization($this->organization, OrganizationRole::Manager);
    $this->employee = memberUserForOrganization($this->organization, OrganizationRole::Employee);
});

it('shows the organization page to the owner and manager, with canManage only for the owner', function () {
    foreach ([$this->owner, $this->manager] as $user) {
        $this->actingAs($user)->get(route('organization.edit'))->assertOk();
    }
});

it('never shows the organization page to an employee, not even read-only (simplified employee space)', function () {
    $this->actingAs($this->employee)->get(route('organization.edit'))->assertForbidden();
});

it('lets the owner update organization details', function () {
    $response = $this->actingAs($this->owner)->patch(route('organization.update'), [
        'name' => 'Nettoyage Pro Services',
        'email' => 'nouveau@nettoyagepro.test',
        'legal_name' => null,
        'phone' => '+229 00 00 00 00',
        'address' => '12 rue des Fleurs',
        'city' => 'Cotonou',
        'postal_code' => '01000',
        'country_code' => 'BJ',
        'timezone' => 'Africa/Porto-Novo',
        'currency' => 'XOF',
    ]);

    $response->assertRedirect(route('organization.edit', absolute: false));

    expect($this->organization->refresh()->name)->toBe('Nettoyage Pro Services')
        ->and($this->organization->email)->toBe('nouveau@nettoyagepro.test');
});

it('forbids a manager or employee from updating organization details', function () {
    foreach ([$this->manager, $this->employee] as $user) {
        $this->actingAs($user)->patch(route('organization.update'), [
            'name' => 'Hacked',
            'email' => 'hacked@example.com',
        ])->assertForbidden();
    }

    expect($this->organization->refresh()->name)->toBe('Nettoyage Pro');
});

it('validates organization update input', function () {
    $this->actingAs($this->owner)->patch(route('organization.update'), [
        'name' => '',
        'email' => 'not-an-email',
    ])->assertSessionHasErrors(['name', 'email']);
});

it('never lets its own organizationDetails prop collide with the shared organization prop used by the sidebar', function () {
    // Régression ciblée (audit indépendant Phase 8) : ce contrôleur renvoyait auparavant sa
    // propre prop `organization` (le modèle complet), qui écrasait silencieusement la prop
    // partagée globale du même nom (HandleInertiaRequests) — rendant `role`/
    // `canManageCollaborators` indisponibles pour la sidebar sur cette page précisément.
    $assetVersion = hash_file('xxh128', public_path('build/manifest.json'));

    $response = $this->actingAs($this->owner)->get(route('organization.edit'), [
        'X-Inertia' => 'true',
        'X-Inertia-Version' => $assetVersion,
    ]);

    $page = $response->json();

    expect($page['props']['organization']['id'])->toBe($this->organization->id)
        ->and($page['props']['organization']['role'])->toBe('owner')
        ->and($page['props']['organization']['canManageCollaborators'])->toBeTrue()
        ->and($page['props']['organizationDetails']['id'])->toBe($this->organization->id)
        ->and($page['props']['organizationDetails'])->toHaveKey('email');
});
