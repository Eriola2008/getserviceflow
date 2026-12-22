<?php

use App\Enums\SubscriptionPlan;
use App\Models\ActivityLog;
use App\Models\Organization;
use App\Models\OrganizationInvitation;
use App\Models\OrganizationMember;
use App\Models\Subscription;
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

it('never exposes the employee list or member counts to a role without collaborator-viewing rights', function () {
    // Correction explicite (audit permissions) : "My employees" (liste + compteurs) doit rester
    // réservée à `OrganizationMemberPolicy::viewAny()` — owner FULL / manager READ / employee
    // NONE — jamais seulement masquée côté React, vérifié ici directement dans le payload JSON
    // brut (pas via un composant React qui pourrait choisir de l'afficher quand même).
    $organization = Organization::factory()->create();
    $owner = User::factory()->create(['email_verified_at' => now()]);
    $manager = User::factory()->create(['email_verified_at' => now()]);
    $employeeUser = User::factory()->create(['email_verified_at' => now()]);

    OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
    ]);
    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $manager->id,
        'role' => 'manager',
    ]);
    OrganizationMember::factory()->employee()->create([
        'organization_id' => $organization->id,
        'user_id' => $employeeUser->id,
    ]);

    $assetVersion = dashboardAssetVersion();

    foreach ([$owner, $manager] as $allowedUser) {
        $page = $this->actingAs($allowedUser)->get(route('dashboard'), [
            'X-Inertia' => 'true',
            'X-Inertia-Version' => $assetVersion,
        ])->json();

        expect($page['props']['employees'])->not->toBeEmpty()
            ->and($page['props']['stats']['members_count'])->toBe(3);
    }

    $employeePage = $this->actingAs($employeeUser)->get(route('dashboard'), [
        'X-Inertia' => 'true',
        'X-Inertia-Version' => $assetVersion,
    ])->json();

    expect($employeePage['props']['employees'])->toBe([])
        ->and($employeePage['props']['stats']['members_count'])->toBe(0)
        ->and($employeePage['props']['stats']['pending_invitations_count'])->toBe(0);
});

/**
 * Correction explicite (bug de limite d'employés signalé) : le Dashboard affichait auparavant la
 * limite D'INTERVENTIONS (`appointmentsPerMonthLimit()`, 200 pour Growth) sous l'étiquette
 * "employees used" — toujours la limite D'EMPLOYÉS (`employeeLimit()`, 10 pour Growth), jamais
 * une autre limite de la même formule.
 */
it('shows the real employee limit (not the appointment limit) in the welcome banner', function () {
    $organization = Organization::factory()->create();
    $owner = User::factory()->create(['email_verified_at' => now()]);

    OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
    ]);
    Subscription::factory()->active(SubscriptionPlan::Growth)->create(['organization_id' => $organization->id]);

    $response = $this->actingAs($owner)->get(route('dashboard'), [
        'X-Inertia' => 'true',
        'X-Inertia-Version' => dashboardAssetVersion(),
    ]);

    $page = $response->json();

    expect($page['props']['welcome']['employees_limit'])->toBe(10)
        ->and($page['props']['welcome']['employees_limit'])->not->toBe(200)
        ->and($page['props']['welcome']['employees_used'])->toBe(1)
        ->and($page['props']['welcome']['appointments_limit'])->toBe(200);
});

it('shows employees_limit as null (unlimited) on the Pro plan, never a stand-in number', function () {
    $organization = Organization::factory()->create();
    $owner = User::factory()->create(['email_verified_at' => now()]);

    OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
    ]);
    Subscription::factory()->active(SubscriptionPlan::Pro)->create(['organization_id' => $organization->id]);

    $response = $this->actingAs($owner)->get(route('dashboard'), [
        'X-Inertia' => 'true',
        'X-Inertia-Version' => dashboardAssetVersion(),
    ]);

    expect($response->json()['props']['welcome']['employees_limit'])->toBeNull();
});

it('hides employees_used/employees_limit from a role without collaborator-viewing rights', function () {
    $organization = Organization::factory()->create();
    $owner = User::factory()->create(['email_verified_at' => now()]);
    $employeeUser = User::factory()->create(['email_verified_at' => now()]);

    OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
    ]);
    OrganizationMember::factory()->employee()->create([
        'organization_id' => $organization->id,
        'user_id' => $employeeUser->id,
    ]);
    Subscription::factory()->active(SubscriptionPlan::Growth)->create(['organization_id' => $organization->id]);

    $response = $this->actingAs($employeeUser)->get(route('dashboard'), [
        'X-Inertia' => 'true',
        'X-Inertia-Version' => dashboardAssetVersion(),
    ]);

    expect($response->json()['props']['welcome']['employees_used'])->toBeNull();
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
