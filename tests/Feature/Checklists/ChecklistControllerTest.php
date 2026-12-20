<?php

use App\Enums\OrganizationRole;
use App\Models\ActivityLog;
use App\Models\Checklist;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\Service;
use App\Models\User;
use App\Support\TenantContext;

function makeOwnerForChecklistController(): array
{
    $organization = Organization::factory()->create();
    $user = User::factory()->create(['email_verified_at' => now()]);

    OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $user->id,
    ]);

    return [$organization, $user];
}

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('lists checklists scoped to the active organization', function () {
    [$organization, $owner] = makeOwnerForChecklistController();
    [$otherOrganization] = makeOwnerForChecklistController();

    Checklist::factory()->create(['organization_id' => $organization->id, 'name' => 'Mine']);
    Checklist::factory()->create(['organization_id' => $otherOrganization->id, 'name' => 'Not mine']);

    $this->actingAs($owner)->get(route('checklists.index'))->assertInertia(fn ($page) => $page
        ->component('checklists/index')
        ->has('checklists.data', 1)
        ->where('checklists.data.0.name', 'Mine')
    );
});

it('creates a checklist with its items in order and logs the activity', function () {
    [, $owner] = makeOwnerForChecklistController();

    $response = $this->actingAs($owner)->post(route('checklists.store'), [
        'name' => 'Contrôle fin de chantier',
        'service_id' => null,
        'items' => [
            ['label' => 'Sol nettoyé'],
            ['label' => 'Poubelles vidées'],
            ['label' => 'Matériel rangé'],
        ],
    ]);

    $response->assertRedirect(route('checklists.index'));

    $checklist = Checklist::where('name', 'Contrôle fin de chantier')->first();

    expect($checklist)->not->toBeNull()
        ->and($checklist->is_active)->toBeTrue()
        ->and($checklist->items()->count())->toBe(3)
        ->and($checklist->items()->orderBy('position')->pluck('label')->all())->toBe([
            'Sol nettoyé', 'Poubelles vidées', 'Matériel rangé',
        ])
        ->and(ActivityLog::where('action', 'checklist.created')->where('subject_id', $checklist->id)->exists())->toBeTrue();
});

it('rejects a checklist with no items', function () {
    [, $owner] = makeOwnerForChecklistController();

    $this->actingAs($owner)->post(route('checklists.store'), [
        'name' => 'Vide',
        'items' => [],
    ])->assertSessionHasErrors(['items']);

    expect(Checklist::where('name', 'Vide')->exists())->toBeFalse();
});

it('rejects a checklist referencing a service from another organization', function () {
    [$organization, $owner] = makeOwnerForChecklistController();
    [$otherOrganization] = makeOwnerForChecklistController();
    $foreignService = Service::factory()->create(['organization_id' => $otherOrganization->id]);

    $this->actingAs($owner)->post(route('checklists.store'), [
        'name' => 'Test',
        'service_id' => $foreignService->id,
        'items' => [['label' => 'Item']],
    ])->assertSessionHasErrors(['service_id']);
});

it('updates a checklist by fully replacing its items, without affecting item history on existing reports', function () {
    [$organization, $owner] = makeOwnerForChecklistController();

    $this->actingAs($owner)->post(route('checklists.store'), [
        'name' => 'Checklist initiale',
        'items' => [['label' => 'A'], ['label' => 'B']],
    ]);
    $checklist = Checklist::where('name', 'Checklist initiale')->first();
    $originalItemIds = $checklist->items()->pluck('id')->all();

    $this->actingAs($owner)->patch(route('checklists.update', $checklist), [
        'name' => 'Checklist renommée',
        'items' => [['label' => 'C'], ['label' => 'D'], ['label' => 'E']],
    ])->assertRedirect(route('checklists.index'));

    $checklist->refresh();

    expect($checklist->name)->toBe('Checklist renommée')
        ->and($checklist->items()->count())->toBe(3)
        ->and($checklist->items()->pluck('label')->all())->toBe(['C', 'D', 'E'])
        ->and($checklist->items()->whereIn('id', $originalItemIds)->exists())->toBeFalse();
});

it('deactivates and reactivates a checklist', function () {
    [, $owner] = makeOwnerForChecklistController();

    $this->actingAs($owner)->post(route('checklists.store'), [
        'name' => 'Checklist',
        'items' => [['label' => 'A']],
    ]);
    $checklist = Checklist::where('name', 'Checklist')->first();

    $this->actingAs($owner)->post(route('checklists.deactivate', $checklist))->assertRedirect();
    expect($checklist->refresh()->is_active)->toBeFalse();

    $this->actingAs($owner)->post(route('checklists.reactivate', $checklist))->assertRedirect();
    expect($checklist->refresh()->is_active)->toBeTrue();
});

it('denies employees from creating, updating or deactivating checklists, but allows read access', function () {
    [$organization] = makeOwnerForChecklistController();
    $employeeUser = User::factory()->create(['email_verified_at' => now()]);

    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $employeeUser->id,
        'role' => OrganizationRole::Employee,
    ]);

    $checklist = Checklist::factory()->create(['organization_id' => $organization->id]);

    $this->actingAs($employeeUser)->get(route('checklists.index'))->assertOk();
    $this->actingAs($employeeUser)->get(route('checklists.create'))->assertForbidden();
    $this->actingAs($employeeUser)->post(route('checklists.store'), ['name' => 'X', 'items' => [['label' => 'a']]])->assertForbidden();
    $this->actingAs($employeeUser)->get(route('checklists.edit', $checklist))->assertForbidden();
    $this->actingAs($employeeUser)->post(route('checklists.deactivate', $checklist))->assertForbidden();
});

it('allows manager to manage checklists (MANAGE, same as services)', function () {
    [$organization] = makeOwnerForChecklistController();
    $managerUser = User::factory()->create(['email_verified_at' => now()]);

    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $managerUser->id,
        'role' => OrganizationRole::Manager,
    ]);

    $this->actingAs($managerUser)->post(route('checklists.store'), [
        'name' => 'Checklist manager',
        'items' => [['label' => 'A']],
    ])->assertRedirect(route('checklists.index'));

    expect(Checklist::where('name', 'Checklist manager')->exists())->toBeTrue();
});

it('requires authentication to access the checklists module', function () {
    $this->get(route('checklists.index'))->assertRedirect(route('login'));
});
