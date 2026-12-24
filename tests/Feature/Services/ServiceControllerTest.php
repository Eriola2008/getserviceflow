<?php

use App\Enums\OrganizationRole;
use App\Models\ActivityLog;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\Service;
use App\Models\User;
use App\Support\TenantContext;

function makeOwnerForServiceController(): array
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

it('lists services scoped to the active organization', function () {
    [$organization, $owner] = makeOwnerForServiceController();
    [$otherOrganization] = makeOwnerForServiceController();

    Service::factory()->create(['organization_id' => $organization->id, 'name' => 'Mine']);
    Service::factory()->create(['organization_id' => $otherOrganization->id, 'name' => 'Not mine']);

    $response = $this->actingAs($owner)->get(route('services.index'));

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('services/index')
        ->has('services.data', 1)
        ->where('services.data.0.name', 'Mine')
    );
});

it('defaults to active services and can show inactive ones explicitly', function () {
    [$organization, $owner] = makeOwnerForServiceController();

    Service::factory()->create(['organization_id' => $organization->id, 'name' => 'Active One']);
    Service::factory()->inactive()->create(['organization_id' => $organization->id, 'name' => 'Inactive One']);

    $this->actingAs($owner)
        ->get(route('services.index'))
        ->assertInertia(fn ($page) => $page->has('services.data', 1)->where('services.data.0.name', 'Active One'));

    $this->actingAs($owner)
        ->get(route('services.index', ['status' => 'inactive']))
        ->assertInertia(fn ($page) => $page->has('services.data', 1)->where('services.data.0.name', 'Inactive One'));
});

it('creates a service and logs the activity', function () {
    [, $owner] = makeOwnerForServiceController();

    $response = $this->actingAs($owner)->post(route('services.store'), [
        'name' => 'Nettoyage de bureaux',
        'description' => 'Nettoyage complet',
        'default_price' => 150,
        'default_tax_rate' => 20,
        'currency' => 'EUR',
        'estimated_duration_minutes' => 120,
        'visibility' => 'all',
    ]);

    $response->assertRedirect(route('services.index'));

    $service = Service::where('name', 'Nettoyage de bureaux')->first();

    expect($service)->not->toBeNull()
        ->and((float) $service->default_price)->toBe(150.0)
        ->and($service->is_active)->toBeTrue()
        ->and(ActivityLog::where('action', 'service.created')->where('subject_id', $service->id)->exists())->toBeTrue();
});

it('rejects service creation with invalid fields', function () {
    [, $owner] = makeOwnerForServiceController();

    $this->actingAs($owner)->post(route('services.store'), [
        'name' => '',
        'default_price' => -10,
        'default_tax_rate' => 150,
        'currency' => 'euro',
        'estimated_duration_minutes' => 0,
    ])->assertSessionHasErrors(['name', 'default_price', 'default_tax_rate', 'currency', 'estimated_duration_minutes']);

    expect(Service::count())->toBe(0);
});

it('updates a service without affecting its name/price validation rules', function () {
    [$organization, $owner] = makeOwnerForServiceController();
    $service = Service::factory()->create(['organization_id' => $organization->id, 'name' => 'Old Name']);

    $this->actingAs($owner)->patch(route('services.update', $service), [
        'name' => 'New Name',
        'description' => null,
        'default_price' => 200,
        'default_tax_rate' => 10,
        'currency' => 'USD',
        'estimated_duration_minutes' => 60,
        'visibility' => 'all',
    ])->assertRedirect(route('services.index'));

    expect($service->refresh()->name)->toBe('New Name')
        ->and((float) $service->default_price)->toBe(200.0)
        ->and($service->currency)->toBe('USD')
        ->and(ActivityLog::where('action', 'service.updated')->where('subject_id', $service->id)->exists())->toBeTrue();
});

it('deactivates and reactivates a service', function () {
    [$organization, $owner] = makeOwnerForServiceController();
    $service = Service::factory()->create(['organization_id' => $organization->id]);

    $this->actingAs($owner)->post(route('services.deactivate', $service))->assertRedirect();
    expect($service->refresh()->is_active)->toBeFalse();

    $this->actingAs($owner)->post(route('services.reactivate', $service))->assertRedirect();
    expect($service->refresh()->is_active)->toBeTrue();
});

it('allows an employee to view the catalogue but not manage it', function () {
    $organization = Organization::factory()->create();
    $employeeUser = User::factory()->create(['email_verified_at' => now()]);

    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $employeeUser->id,
        'role' => OrganizationRole::Employee,
    ]);

    $service = Service::factory()->create(['organization_id' => $organization->id]);

    // Charge utile complète et valide pour update/store : sans quoi la validation du Form Request
    // (qui s'exécute avant Gate::authorize() dans le contrôleur) échouerait la première et
    // masquerait le vrai statut 403 attendu derrière un 302 de validation.
    $validServicePayload = [
        'name' => 'Nope',
        'default_price' => 100,
        'default_tax_rate' => 20,
        'currency' => 'EUR',
        'estimated_duration_minutes' => 60,
        'visibility' => 'all',
    ];

    $this->actingAs($employeeUser)->get(route('services.index'))->assertOk();
    $this->actingAs($employeeUser)->get(route('services.create'))->assertForbidden();
    $this->actingAs($employeeUser)->post(route('services.store'), $validServicePayload)->assertForbidden();
    $this->actingAs($employeeUser)->patch(route('services.update', $service), $validServicePayload)->assertForbidden();
    $this->actingAs($employeeUser)->post(route('services.deactivate', $service))->assertForbidden();

    expect(Service::count())->toBe(1);
});

it('requires authentication to access the services module', function () {
    $this->get(route('services.index'))->assertRedirect(route('login'));
});
