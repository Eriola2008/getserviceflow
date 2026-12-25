<?php

use App\Enums\AppointmentStatus;
use App\Enums\OrganizationRole;
use App\Models\Appointment;
use App\Models\AppointmentRequest;
use App\Models\Checklist;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Support\TenantContext;

/**
 * Correctif de précision (2026-12-25) : badge "nouveau" sur l'entrée de sidebar Checklists —
 * signal réel (une mission terminée, assignée à l'employé, dont le service a une checklist
 * active, sans rapport encore soumis), jamais une valeur fictive. Réutilise
 * `makeOwnerWithCustomerAndServiceForAppointments()` (AppointmentControllerTest.php, fonction
 * Pest globale).
 */
afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

function assignEmployeeToAppointment(int $organizationId, Appointment $appointment, User $employeeUser): void
{
    $member = OrganizationMember::factory()->create([
        'organization_id' => $organizationId,
        'user_id' => $employeeUser->id,
        'role' => OrganizationRole::Employee,
    ]);

    app(TenantContext::class)->setOrganization($organizationId);
    $appointment->assignments()->create([
        'organization_id' => $organizationId,
        'organization_member_id' => $member->id,
        'assigned_at' => now(),
    ]);
    app(TenantContext::class)->markUnresolved();
}

it('counts a completed, assigned job with an active checklist and no report yet, and drops to zero once a report is submitted', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service));
    $appointment = Appointment::where('title', 'Intervention de test')->first();

    $employeeUser = User::factory()->create(['email_verified_at' => now()]);
    assignEmployeeToAppointment($organization->id, $appointment, $employeeUser);

    app(TenantContext::class)->setOrganization($organization->id);
    Checklist::factory()->create([
        'organization_id' => $organization->id,
        'service_id' => $service->id,
        'is_active' => true,
    ]);
    $appointment->update(['status' => AppointmentStatus::Completed]);
    app(TenantContext::class)->markUnresolved();

    $this->actingAs($employeeUser)->get(route('dashboard'))
        ->assertInertia(fn ($page) => $page->where('navCounts.checklists', 1));

    $this->actingAs($employeeUser)->post(route('appointments.reports.store', $appointment), [
        'notes' => 'All good.',
        'checklist_answers' => [],
    ])->assertRedirect();

    $this->actingAs($employeeUser)->get(route('dashboard'))
        ->assertInertia(fn ($page) => $page->where('navCounts.checklists', 0));
});

it('never counts a completed assigned job whose service has no active checklist', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service));
    $appointment = Appointment::where('title', 'Intervention de test')->first();

    $employeeUser = User::factory()->create(['email_verified_at' => now()]);
    assignEmployeeToAppointment($organization->id, $appointment, $employeeUser);

    app(TenantContext::class)->setOrganization($organization->id);
    $appointment->update(['status' => AppointmentStatus::Completed]);
    app(TenantContext::class)->markUnresolved();

    $this->actingAs($employeeUser)->get(route('dashboard'))
        ->assertInertia(fn ($page) => $page->where('navCounts.checklists', 0));
});

it('shows a pending job request count to both the owner and the manager, visible as a sidebar badge, not only a banner', function () {
    [$organization, $owner, $customer] = makeOwnerWithCustomerAndServiceForAppointments();

    $manager = User::factory()->create(['email_verified_at' => now()]);
    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $manager->id,
        'role' => OrganizationRole::Manager,
    ]);

    app(TenantContext::class)->setOrganization($organization->id);
    AppointmentRequest::create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'title' => 'Routine service',
        'status' => 'pending',
    ]);
    app(TenantContext::class)->markUnresolved();

    $this->actingAs($owner)->get(route('dashboard'))
        ->assertInertia(fn ($page) => $page->where('navCounts.requests', 1));

    $this->actingAs($manager)->get(route('dashboard'))
        ->assertInertia(fn ($page) => $page->where('navCounts.requests', 1));
});
