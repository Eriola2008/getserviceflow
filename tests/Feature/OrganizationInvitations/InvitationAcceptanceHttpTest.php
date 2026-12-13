<?php

use App\Enums\InvitationStatus;
use App\Enums\OrganizationRole;
use App\Models\Organization;
use App\Models\OrganizationInvitation;
use App\Models\OrganizationMember;
use App\Models\User;

it('renders the public acceptance page with the invitation context, for any visitor', function () {
    $organization = Organization::factory()->create(['name' => 'Acme Nettoyage']);

    OrganizationInvitation::factory()->manager()->withPlainToken('show-token')->create([
        'organization_id' => $organization->id,
        'email' => 'invitee@example.com',
    ]);

    // En-tête X-Inertia : simule une navigation côté client pour obtenir directement le payload
    // JSON, sans dépendre du manifeste Vite construit (la page a bien un composant React, mais on
    // évite ici toute dépendance à l'état du build). La version doit correspondre exactement à
    // celle calculée par Inertia\Middleware::version() (hash xxh128 du manifeste), sous peine de
    // 409 "stale version".
    $assetVersion = hash_file('xxh128', public_path('build/manifest.json'));

    $response = $this->get(route('invitations.show', ['token' => 'show-token']), [
        'X-Inertia' => 'true',
        'X-Inertia-Version' => $assetVersion,
    ]);

    $response->assertOk();

    $page = $response->json();

    expect($page['component'])->toBe('auth/accept-invitation')
        ->and($page['props']['token'])->toBe('show-token')
        ->and($page['props']['authenticated'])->toBeFalse()
        ->and($page['props']['valid'])->toBeTrue()
        ->and($page['props']['organizationName'])->toBe('Acme Nettoyage')
        ->and($page['props']['role'])->toBe('Manager')
        ->and($page['props']['invitedEmail'])->toBe('invitee@example.com');
});

it('reports an unknown or no longer acceptable token as invalid on the public page', function () {
    OrganizationInvitation::factory()->revoked()->withPlainToken('revoked-show-token')->create();

    $assetVersion = hash_file('xxh128', public_path('build/manifest.json'));

    $response = $this->get(route('invitations.show', ['token' => 'revoked-show-token']), [
        'X-Inertia' => 'true',
        'X-Inertia-Version' => $assetVersion,
    ]);

    $page = $response->json();

    expect($page['props']['valid'])->toBeFalse();

    $unknownResponse = $this->get(route('invitations.show', ['token' => 'never-issued']), [
        'X-Inertia' => 'true',
        'X-Inertia-Version' => $assetVersion,
    ]);

    expect($unknownResponse->json('props.valid'))->toBeFalse();
});

it('lets an authenticated user with the matching e-mail accept and become a member', function () {
    $organization = Organization::factory()->create();
    $user = User::factory()->create(['email' => 'match@example.com']);

    OrganizationInvitation::factory()->manager()->withPlainToken('accept-token')->create([
        'organization_id' => $organization->id,
        'email' => 'match@example.com',
    ]);

    $response = $this->actingAs($user)->post(route('invitations.accept', ['token' => 'accept-token']));

    $response->assertRedirect(route('dashboard', absolute: false));

    expect(OrganizationMember::where('organization_id', $organization->id)->where('user_id', $user->id)->where('role', OrganizationRole::Manager)->exists())->toBeTrue();
});

it('rejects acceptance by an authenticated user whose e-mail does not match the invitation', function () {
    $organization = Organization::factory()->create();
    $user = User::factory()->create(['email' => 'wrong@example.com']);

    OrganizationInvitation::factory()->withPlainToken('mismatch-http-token')->create([
        'organization_id' => $organization->id,
        'email' => 'right@example.com',
    ]);

    $this->actingAs($user)
        ->post(route('invitations.accept', ['token' => 'mismatch-http-token']))
        ->assertSessionHasErrors('token');
});

it('lets a guest create an account from the invitation e-mail and logs them in', function () {
    $organization = Organization::factory()->create();

    $invitation = OrganizationInvitation::factory()->withPlainToken('guest-token')->create([
        'organization_id' => $organization->id,
        'email' => 'guest@example.com',
    ]);

    $response = $this->post(route('invitations.accept', ['token' => 'guest-token']), [
        'name' => 'Guest User',
        'password' => 'correct-horse-battery-staple',
        'password_confirmation' => 'correct-horse-battery-staple',
        // Tenté injection : ne doit jamais prendre le dessus sur l'e-mail de l'invitation.
        'email' => 'attacker@example.com',
    ]);

    $response->assertRedirect(route('dashboard', absolute: false));

    $this->assertAuthenticated();

    $createdUser = User::where('email', 'guest@example.com')->first();
    expect($createdUser)->not->toBeNull()
        ->and(User::where('email', 'attacker@example.com')->exists())->toBeFalse()
        ->and($invitation->refresh()->status)->toBe(InvitationStatus::Accepted);
});

it('rejects an invalid token on the acceptance endpoint', function () {
    $this->post(route('invitations.accept', ['token' => 'does-not-exist']), [
        'name' => 'Nobody',
        'password' => 'correct-horse-battery-staple',
        'password_confirmation' => 'correct-horse-battery-staple',
    ])->assertSessionHasErrors('token');
});
