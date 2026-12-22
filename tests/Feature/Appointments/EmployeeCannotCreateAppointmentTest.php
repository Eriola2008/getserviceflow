<?php

use App\Enums\OrganizationRole;
use App\Models\Appointment;
use App\Models\Customer;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\Service;
use App\Models\User;
use App\Support\TenantContext;

/**
 * Correction explicite (audit permissions, suite à "Correction importante concernant les
 * permissions du rôle EMPLOYEE") : l'employee ne doit jamais voir, ni pouvoir déclencher, une
 * action de création de mission — ni sur le tableau de bord, ni sur la liste des interventions,
 * ni sur le calendrier, ni en appelant directement la route. Ses seules actions légitimes restent
 * celles de l'exécution d'une mission qui lui est assignée (démarrer, checklist, photos,
 * terminer) — couvertes ailleurs (`AppointmentControllerTest`, `AppointmentPhotoTest`,
 * `AppointmentReportTest`) et non modifiées ici.
 */
function makeOrganizationWithAllThreeRoles(): array
{
    $organization = Organization::factory()->create();

    $owner = User::factory()->create(['email_verified_at' => now()]);
    $manager = User::factory()->create(['email_verified_at' => now()]);
    $employee = User::factory()->create(['email_verified_at' => now()]);

    OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
    ]);
    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $manager->id,
        'role' => OrganizationRole::Manager,
    ]);
    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $employee->id,
        'role' => OrganizationRole::Employee,
    ]);

    $customer = Customer::factory()->create(['organization_id' => $organization->id]);
    $service = Service::factory()->create([
        'organization_id' => $organization->id,
        'default_price' => 100,
        'default_tax_rate' => 20,
        'currency' => 'EUR',
        'estimated_duration_minutes' => 60,
    ]);

    return [$organization, $owner, $manager, $employee, $customer, $service];
}

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('never exposes a create-appointment affordance to employee on the dashboard', function () {
    [, $owner, $manager, $employee] = makeOrganizationWithAllThreeRoles();

    $this->actingAs($owner)->get(route('dashboard'))
        ->assertInertia(fn ($page) => $page->where('welcome.can_create_appointment', true));

    $this->actingAs($manager)->get(route('dashboard'))
        ->assertInertia(fn ($page) => $page->where('welcome.can_create_appointment', true));

    $this->actingAs($employee)->get(route('dashboard'))
        ->assertInertia(fn ($page) => $page->where('welcome.can_create_appointment', false));
});

it('never exposes the create action to employee on the appointments list or calendar', function () {
    [, $owner, $manager, $employee] = makeOrganizationWithAllThreeRoles();

    $this->actingAs($owner)->get(route('appointments.index'))
        ->assertInertia(fn ($page) => $page->where('can.create', true));
    $this->actingAs($owner)->get(route('appointments.calendar'))
        ->assertInertia(fn ($page) => $page->where('can.create', true));

    $this->actingAs($manager)->get(route('appointments.index'))
        ->assertInertia(fn ($page) => $page->where('can.create', true));
    $this->actingAs($manager)->get(route('appointments.calendar'))
        ->assertInertia(fn ($page) => $page->where('can.create', true));

    $this->actingAs($employee)->get(route('appointments.index'))
        ->assertInertia(fn ($page) => $page->where('can.create', false));
    $this->actingAs($employee)->get(route('appointments.calendar'))
        ->assertInertia(fn ($page) => $page->where('can.create', false));
});

it('rejects an employee creating an appointment directly via the store route, even with a valid payload', function () {
    [, , , $employee, $customer, $service] = makeOrganizationWithAllThreeRoles();

    $this->actingAs($employee)->get(route('appointments.create'))->assertForbidden();

    $this->actingAs($employee)->post(route('appointments.store'), [
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'title' => 'Tentative employee',
        'scheduled_start_at' => '2026-06-15 09:00:00',
    ])->assertForbidden();

    expect(Appointment::count())->toBe(0);
});

it('confirms owner and manager both still create appointments successfully after this fix', function () {
    [, $owner, $manager, , $customer, $service] = makeOrganizationWithAllThreeRoles();

    $this->actingAs($owner)->post(route('appointments.store'), [
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'title' => 'Mission owner',
        'scheduled_start_at' => '2026-06-15 09:00:00',
    ])->assertRedirect();

    $this->actingAs($manager)->post(route('appointments.store'), [
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'title' => 'Mission manager',
        'scheduled_start_at' => '2026-06-16 09:00:00',
    ])->assertRedirect();

    expect(Appointment::count())->toBe(2);
});
