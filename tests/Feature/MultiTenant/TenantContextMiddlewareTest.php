<?php

use App\Enums\OrganizationRole;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Support\TenantContext;
use Illuminate\Support\Facades\Route;

beforeEach(function () {
    Route::middleware(['web', 'auth', 'tenant'])->get('/__test/tenant-probe', function () {
        return response()->json([
            'organization_id' => app(TenantContext::class)->organizationId(),
        ]);
    });
});

function createActiveMember(Organization $organization, User $user, OrganizationRole $role = OrganizationRole::Employee): OrganizationMember
{
    return OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $user->id,
        'role' => $role,
        'status' => 'active',
    ]);
}

it('resolves the single active organization of a user without ambiguity', function () {
    $organization = Organization::factory()->create();
    $user = User::factory()->create();
    createActiveMember($organization, $user);

    $response = $this->actingAs($user)->get('/__test/tenant-probe');

    $response->assertOk();
    expect($response->json('organization_id'))->toBe($organization->id);
});

it('rejects access when the user has no organization membership at all', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->get('/__test/tenant-probe')->assertForbidden();
});

it('rejects access when the user belongs to several organizations without an explicit selection', function () {
    $user = User::factory()->create();
    createActiveMember(Organization::factory()->create(), $user);
    createActiveMember(Organization::factory()->create(), $user);

    $this->actingAs($user)->get('/__test/tenant-probe')->assertForbidden();
});

it('resolves the explicitly selected organization when the user belongs to several', function () {
    $user = User::factory()->create();
    $orgA = Organization::factory()->create();
    $orgB = Organization::factory()->create();
    createActiveMember($orgA, $user);
    createActiveMember($orgB, $user);

    $response = $this->actingAs($user)
        ->withSession(['current_organization_id' => $orgB->id])
        ->get('/__test/tenant-probe');

    $response->assertOk();
    expect($response->json('organization_id'))->toBe($orgB->id);
});

it('ignores an organization_id forged in the request and relies only on real membership', function () {
    $legitimateOrg = Organization::factory()->create();
    $foreignOrg = Organization::factory()->create();
    $user = User::factory()->create();
    createActiveMember($legitimateOrg, $user);

    Route::middleware(['web', 'auth', 'tenant'])->post('/__test/tenant-probe-post', function () {
        return response()->json(['organization_id' => app(TenantContext::class)->organizationId()]);
    });

    $response = $this->actingAs($user)
        ->post('/__test/tenant-probe-post', ['organization_id' => $foreignOrg->id]);

    $response->assertOk();
    expect($response->json('organization_id'))->toBe($legitimateOrg->id)
        ->and($response->json('organization_id'))->not->toBe($foreignOrg->id);
});

it('rejects access when the resolved organization is suspended', function () {
    $organization = Organization::factory()->suspended()->create();
    $user = User::factory()->create();
    createActiveMember($organization, $user);

    $this->actingAs($user)->get('/__test/tenant-probe')->assertForbidden();
});

it('rejects access when the resolved organization is archived', function () {
    $organization = Organization::factory()->archived()->create();
    $user = User::factory()->create();
    createActiveMember($organization, $user);

    $this->actingAs($user)->get('/__test/tenant-probe')->assertForbidden();
});

it('rejects access when the membership itself is suspended', function () {
    $organization = Organization::factory()->create();
    $user = User::factory()->create();
    OrganizationMember::factory()->suspended()->create([
        'organization_id' => $organization->id,
        'user_id' => $user->id,
    ]);

    $this->actingAs($user)->get('/__test/tenant-probe')->assertForbidden();
});

it('rejects access when the membership is removed', function () {
    $organization = Organization::factory()->create();
    $user = User::factory()->create();
    OrganizationMember::factory()->removed()->create([
        'organization_id' => $organization->id,
        'user_id' => $user->id,
    ]);

    $this->actingAs($user)->get('/__test/tenant-probe')->assertForbidden();
});

it('rejects unauthenticated access entirely', function () {
    $this->get('/__test/tenant-probe')->assertRedirect();
});
