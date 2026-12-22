<?php

use App\Enums\OrganizationRole;
use App\Models\ActivityLog;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Support\TenantContext;

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('lets an authenticated user create an organization and become its owner', function () {
    $user = User::factory()->create(['email_verified_at' => now()]);

    $response = $this->actingAs($user)->post(route('organization.store'), [
        'name' => 'Nettoyage Excellence',
        'email' => 'contact@nettoyage-excellence.test',
        'phone' => '+229 90 00 00 00',
        'address' => '12 rue des Fleurs',
        'city' => 'Cotonou',
        'postal_code' => '01000',
        'country_code' => 'BJ',
        'timezone' => 'Africa/Porto-Novo',
        'currency' => 'XOF',
    ]);

    // Correction explicite (audit permissions, Partie 2.1) : plus de redirection directe vers le
    // tableau de bord — l'owner doit d'abord choisir une formule (`organization.plan.create`).
    $response->assertRedirect(route('organization.plan.create', absolute: false));

    $organization = Organization::where('name', 'Nettoyage Excellence')->first();

    expect($organization)->not->toBeNull()
        ->and($organization->status)->toBe('active')
        ->and($organization->slug)->not->toBeEmpty()
        ->and($organization->subscription)->toBeNull();

    $membership = OrganizationMember::where('organization_id', $organization->id)
        ->where('user_id', $user->id)
        ->first();

    expect($membership)->not->toBeNull()
        ->and($membership->role)->toBe(OrganizationRole::Owner)
        ->and($membership->status)->toBe('active')
        ->and(ActivityLog::where('action', 'organization.created')->where('subject_id', $organization->id)->exists())->toBeTrue();
});

it('blocks access to the rest of the product until the owner has chosen a plan for the organization just created', function () {
    $user = User::factory()->create(['email_verified_at' => now()]);

    $this->actingAs($user)->post(route('organization.store'), [
        'name' => 'Clean Co',
        'email' => 'contact@cleanco.test',
        'city' => 'Cotonou',
        'country_code' => 'BJ',
        'timezone' => 'Africa/Porto-Novo',
        'currency' => 'XOF',
    ]);

    $this->actingAs($user)->get(route('organization.edit'))
        ->assertRedirect(route('organization.plan.create', absolute: false));

    $this->actingAs($user)->get(route('dashboard'))
        ->assertRedirect(route('organization.plan.create', absolute: false));
});

it('resolves the newly created organization as the active tenant context once a plan has been chosen', function () {
    $user = User::factory()->create(['email_verified_at' => now()]);

    $this->actingAs($user)->post(route('organization.store'), [
        'name' => 'Clean Co',
        'email' => 'contact@cleanco.test',
        'city' => 'Cotonou',
        'country_code' => 'BJ',
        'timezone' => 'Africa/Porto-Novo',
        'currency' => 'XOF',
    ]);

    $this->actingAs($user)->post(route('organization.plan.store'), ['plan' => 'growth'])
        ->assertRedirect(route('dashboard', absolute: false));

    $this->actingAs($user)->get(route('organization.edit'))->assertOk();
});

it('rejects organization creation without the required fields', function () {
    $user = User::factory()->create(['email_verified_at' => now()]);

    $this->actingAs($user)
        ->post(route('organization.store'), ['name' => '', 'email' => 'not-an-email'])
        ->assertSessionHasErrors(['name', 'email', 'city', 'country_code', 'timezone', 'currency']);

    expect(Organization::count())->toBe(0);
});

it('requires authentication to create an organization', function () {
    $this->post(route('organization.store'), [
        'name' => 'Should Not Exist',
        'email' => 'nope@example.com',
    ])->assertRedirect(route('login'));

    expect(Organization::count())->toBe(0);
});

it('never lets a user join an existing organization by supplying an identifier', function () {
    // Garantit l'absence de tout paramètre "organization_id" exploitable : la création ignore
    // toute donnée d'entrée autre que les champs validés (name/email/phone/address/city/postal_code).
    $existing = Organization::factory()->create(['name' => 'Organisation Existante']);
    $user = User::factory()->create(['email_verified_at' => now()]);

    $this->actingAs($user)->post(route('organization.store'), [
        'name' => 'Ma Nouvelle Entreprise',
        'email' => 'moi@example.com',
        'city' => 'Cotonou',
        'country_code' => 'BJ',
        'timezone' => 'Africa/Porto-Novo',
        'currency' => 'XOF',
        'organization_id' => $existing->id,
    ]);

    expect(OrganizationMember::where('user_id', $user->id)->where('organization_id', $existing->id)->exists())->toBeFalse()
        ->and(OrganizationMember::where('user_id', $user->id)->count())->toBe(1);
});
