<?php

use App\Models\ActivityLog;
use App\Models\Organization;
use App\Models\OrganizationInvitation;
use App\Models\OrganizationMember;
use App\Models\User;

function dashboardAssetVersion(): string
{
    return hash_file('xxh128', public_path('build/manifest.json'));
}

it('shows the empty-organization state for a user with no organization', function () {
    $user = User::factory()->create(['email_verified_at' => now()]);

    $response = $this->actingAs($user)->get(route('dashboard'), [
        'X-Inertia' => 'true',
        'X-Inertia-Version' => dashboardAssetVersion(),
    ]);

    $response->assertOk();

    $page = $response->json();

    expect($page['props']['organization'])->toBeNull()
        ->and($page['props'])->not->toHaveKey('stats');
});

it('shows real member and invitation counts scoped to the active organization only', function () {
    $organization = Organization::factory()->create();
    $owner = User::factory()->create(['email_verified_at' => now()]);

    OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
    ]);
    OrganizationMember::factory()->employee()->suspended()->create([
        'organization_id' => $organization->id,
    ]);

    $otherOrganization = Organization::factory()->create();
    OrganizationInvitation::factory()->create([
        'organization_id' => $otherOrganization->id,
    ]);
    OrganizationInvitation::factory()->create([
        'organization_id' => $organization->id,
    ]);

    $response = $this->actingAs($owner)->get(route('dashboard'), [
        'X-Inertia' => 'true',
        'X-Inertia-Version' => dashboardAssetVersion(),
    ]);

    $page = $response->json();

    expect($page['props']['organization']['id'])->toBe($organization->id)
        // Un seul membre actif (l'owner) : l'employé suspendu n'est pas compté.
        ->and($page['props']['stats']['members_count'])->toBe(1)
        // Seule l'invitation de SA propre organisation est comptée.
        ->and($page['props']['stats']['pending_invitations_count'])->toBe(1);
});

it('never lets its own stats/activity props collide with the shared organization prop used by the sidebar', function () {
    // Régression ciblée (audit indépendant Phase 8) : ce contrôleur renvoyait auparavant sa
    // propre prop `organization` ({id, name} seulement), écrasant silencieusement la prop
    // partagée globale du même nom — rendant `role`/`canManageCollaborators` indisponibles pour
    // la sidebar précisément sur le tableau de bord.
    $organization = Organization::factory()->create();
    $owner = User::factory()->create(['email_verified_at' => now()]);
    $employee = User::factory()->create(['email_verified_at' => now()]);

    OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
    ]);
    OrganizationMember::factory()->employee()->create([
        'organization_id' => $organization->id,
        'user_id' => $employee->id,
    ]);

    $assetVersion = dashboardAssetVersion();

    $ownerPage = $this->actingAs($owner)->get(route('dashboard'), [
        'X-Inertia' => 'true',
        'X-Inertia-Version' => $assetVersion,
    ])->json();

    expect($ownerPage['props']['organization']['id'])->toBe($organization->id)
        ->and($ownerPage['props']['organization']['role'])->toBe('owner')
        ->and($ownerPage['props']['organization']['canManageCollaborators'])->toBeTrue();

    $employeePage = $this->actingAs($employee)->get(route('dashboard'), [
        'X-Inertia' => 'true',
        'X-Inertia-Version' => $assetVersion,
    ])->json();

    expect($employeePage['props']['organization']['role'])->toBe('employee')
        ->and($employeePage['props']['organization']['canManageCollaborators'])->toBeFalse();
});

it('logs and reflects a real recent action in the activity feed', function () {
    $organization = Organization::factory()->create();
    $owner = User::factory()->create(['email_verified_at' => now(), 'name' => 'Awa Owner']);

    OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
    ]);

    ActivityLog::create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
        'action' => 'organization.created',
        'subject_type' => Organization::class,
        'subject_id' => $organization->id,
    ]);

    $response = $this->actingAs($owner)->get(route('dashboard'), [
        'X-Inertia' => 'true',
        'X-Inertia-Version' => dashboardAssetVersion(),
    ]);

    $page = $response->json();

    expect($page['props']['recentActivity'])->toHaveCount(1)
        ->and($page['props']['recentActivity'][0]['action'])->toBe('organization.created')
        ->and($page['props']['recentActivity'][0]['user']['name'])->toBe('Awa Owner');
});
