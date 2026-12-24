<?php

use App\Enums\OrganizationRole;
use App\Models\Appointment;
use App\Models\AppointmentPhoto;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Notifications\PriceAdjustmentDeclinedNotification;
use App\Notifications\PriceAdjustmentProposedNotification;
use App\Support\TenantContext;
use Illuminate\Support\Facades\Notification;

/**
 * AJOUT 2 C (2026-12-25) : l'employé sur place propose un nouveau prix, owner/manager
 * approuve (éventuellement en corrigeant) ou refuse — jamais appliqué tant que ce dernier n'a pas
 * tranché, et aucun démarrage tant qu'une proposition reste `pending` ("le prix doit être clair
 * pour tout le monde avant que le travail ne démarre"). Réutilise
 * `makeOwnerWithCustomerAndServiceForAppointments()` (AppointmentControllerTest.php, fonction Pest
 * globale).
 */
function makeAssignedEmployeeForPriceAdjustment(int $organizationId, Appointment $appointment): User
{
    $employeeUser = User::factory()->create(['email_verified_at' => now()]);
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

    return $employeeUser;
}

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('lets the assigned employee propose a price adjustment, notifying the owner, without touching unit_price yet', function () {
    Notification::fake();
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service));
    $appointment = Appointment::where('title', 'Intervention de test')->first();
    $originalPrice = (string) $appointment->unit_price;

    $employeeUser = makeAssignedEmployeeForPriceAdjustment($organization->id, $appointment);

    $this->actingAs($employeeUser)->post(route('appointments.price-adjustment.propose', $appointment), [
        'adjusted_price' => 199.99,
        'reason' => 'Extra work needed on site',
    ])->assertRedirect();

    $appointment->refresh();

    expect($appointment->price_adjustment_status->value)->toBe('pending')
        ->and((float) $appointment->adjusted_price)->toBe(199.99)
        ->and((string) $appointment->unit_price)->toBe($originalPrice);

    Notification::assertSentTo($owner, PriceAdjustmentProposedNotification::class);
});

it('blocks starting the job while a price adjustment is still pending, and allows it again once approved', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service));
    $appointment = Appointment::where('title', 'Intervention de test')->first();

    $employeeUser = makeAssignedEmployeeForPriceAdjustment($organization->id, $appointment);

    app(TenantContext::class)->setOrganization($organization->id);
    AppointmentPhoto::factory()->create([
        'organization_id' => $organization->id,
        'appointment_id' => $appointment->id,
        'photo_type' => 'before',
    ]);
    app(TenantContext::class)->markUnresolved();

    $this->actingAs($employeeUser)->post(route('appointments.price-adjustment.propose', $appointment), [
        'adjusted_price' => 199.99,
        'reason' => 'Extra work needed on site',
    ]);

    $this->actingAs($employeeUser)->post(route('appointments.start', $appointment))->assertRedirect();
    expect($appointment->refresh()->status->value)->toBe('scheduled');

    $this->actingAs($owner)->post(route('appointments.price-adjustment.approve', $appointment), [])->assertRedirect();

    $this->actingAs($employeeUser)->post(route('appointments.start', $appointment))->assertRedirect();
    expect($appointment->refresh()->status->value)->toBe('in_progress')
        ->and((float) $appointment->unit_price)->toBe(199.99);
});

it('lets the owner correct the proposed price before approving, applying the corrected amount', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service));
    $appointment = Appointment::where('title', 'Intervention de test')->first();

    $employeeUser = makeAssignedEmployeeForPriceAdjustment($organization->id, $appointment);

    $this->actingAs($employeeUser)->post(route('appointments.price-adjustment.propose', $appointment), [
        'adjusted_price' => 199.99,
        'reason' => 'Extra work needed on site',
    ]);

    $this->actingAs($owner)->post(route('appointments.price-adjustment.approve', $appointment), [
        'corrected_price' => 150,
    ])->assertRedirect();

    $appointment->refresh();

    expect((float) $appointment->unit_price)->toBe(150.0)
        ->and($appointment->price_adjustment_status->value)->toBe('approved');
});

it('lets the owner decline a price adjustment, leaving unit_price untouched and notifying only the employee', function () {
    Notification::fake();
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service));
    $appointment = Appointment::where('title', 'Intervention de test')->first();
    $originalPrice = (string) $appointment->unit_price;

    $employeeUser = makeAssignedEmployeeForPriceAdjustment($organization->id, $appointment);

    $this->actingAs($employeeUser)->post(route('appointments.price-adjustment.propose', $appointment), [
        'adjusted_price' => 199.99,
        'reason' => 'Extra work needed on site',
    ]);

    $this->actingAs($owner)->post(route('appointments.price-adjustment.decline', $appointment), [
        'reason' => 'Not approved, stick to the original quote',
    ])->assertRedirect();

    $appointment->refresh();

    expect((string) $appointment->unit_price)->toBe($originalPrice)
        ->and($appointment->price_adjustment_status->value)->toBe('declined');

    Notification::assertSentTo($employeeUser, PriceAdjustmentDeclinedNotification::class);
});

it('never lets an unassigned employee propose a price adjustment, nor an employee review one', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service));
    $appointment = Appointment::where('title', 'Intervention de test')->first();

    $unassignedEmployee = User::factory()->create(['email_verified_at' => now()]);
    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $unassignedEmployee->id,
        'role' => OrganizationRole::Employee,
    ]);

    $this->actingAs($unassignedEmployee)->post(route('appointments.price-adjustment.propose', $appointment), [
        'adjusted_price' => 199.99,
        'reason' => 'Trying anyway',
    ])->assertForbidden();

    $assignedEmployee = makeAssignedEmployeeForPriceAdjustment($organization->id, $appointment);

    $this->actingAs($assignedEmployee)->post(route('appointments.price-adjustment.propose', $appointment), [
        'adjusted_price' => 199.99,
        'reason' => 'Extra work needed on site',
    ]);

    $this->actingAs($assignedEmployee)->post(route('appointments.price-adjustment.approve', $appointment), [])
        ->assertForbidden();
});
