<?php

use App\Enums\AppointmentStatus;
use App\Enums\OrganizationRole;
use App\Models\Appointment;
use App\Models\AppointmentPhoto;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Support\TenantContext;

/**
 * Reproduction exacte du bug réel rapporté par Abiola : connectée en tant qu'employée, elle
 * clique sur « Démarrer » pour une intervention `scheduled` qui lui est assignée, et recevait
 * `Transition from "Scheduled" to "In progress" is not allowed.` plutôt que la mission démarrée.
 * Corrigé dans `AppointmentStatus::allowedTransitions()`. Réutilise
 * `makeOwnerWithCustomerAndServiceForAppointments()` (fonction globale Pest définie dans
 * `AppointmentControllerTest.php`).
 */
afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('lets an assigned employee start a scheduled appointment directly, with no confirmed step required', function () {
    [$organization, , $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $employeeUser = User::factory()->create(['email_verified_at' => now()]);
    $member = OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $employeeUser->id,
        'role' => OrganizationRole::Employee,
    ]);

    app(TenantContext::class)->setOrganization($organization->id);
    $appointment = Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'status' => AppointmentStatus::Scheduled,
    ]);
    $appointment->assignments()->create([
        'organization_id' => $organization->id,
        'organization_member_id' => $member->id,
        'assigned_at' => now(),
    ]);
    AppointmentPhoto::factory()->create([
        'organization_id' => $organization->id,
        'appointment_id' => $appointment->id,
        'photo_type' => 'before',
    ]);
    app(TenantContext::class)->markUnresolved();

    $response = $this->actingAs($employeeUser)->post(route('appointments.start', $appointment));

    $response->assertRedirect();
    $response->assertSessionMissing('error');

    app(TenantContext::class)->setOrganization($organization->id);
    expect($appointment->fresh()->status)->toBe(AppointmentStatus::InProgress)
        ->and($appointment->fresh()->started_at)->not->toBeNull();
});

it('exposes the start action to the assigned employee in the appointment edit page even while still scheduled', function () {
    [$organization, , $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $employeeUser = User::factory()->create(['email_verified_at' => now()]);
    $member = OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $employeeUser->id,
        'role' => OrganizationRole::Employee,
    ]);

    app(TenantContext::class)->setOrganization($organization->id);
    $appointment = Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'status' => AppointmentStatus::Scheduled,
    ]);
    $appointment->assignments()->create([
        'organization_id' => $organization->id,
        'organization_member_id' => $member->id,
        'assigned_at' => now(),
    ]);
    app(TenantContext::class)->markUnresolved();

    $this->actingAs($employeeUser)->get(route('appointments.edit', $appointment))->assertInertia(fn ($page) => $page
        ->where('appointment.can.start', true)
    );
});
