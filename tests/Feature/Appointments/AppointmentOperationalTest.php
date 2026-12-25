<?php

use App\Enums\OrganizationRole;
use App\Models\Appointment;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Support\TenantContext;

/**
 * Phase 7.1 (autorisation explicite du 2026-12-15) : vérifie que les informations client
 * (nom/adresse/téléphone) sont bien exposées au sein d'une intervention accessible, sans jamais
 * ouvrir de route générale vers le module Clients pour un employé, et que les heures réelles
 * `started_at`/`completed_at` sont fixées côté serveur, jamais écrasées, jamais modifiables par le
 * client. Réutilise `makeOwnerWithCustomerAndServiceForAppointments()`/`validAppointmentPayload()`
 * définies dans AppointmentControllerTest.php (fonctions globales Pest, chargées une seule fois).
 */
afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('exposes the customer name, address and phone within an appointment the employee is assigned to', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();
    $customer->update(['address' => '12 rue des Lilas, 75011 Paris', 'phone' => '+33 6 12 34 56 78']);

    $employeeUser = User::factory()->create(['email_verified_at' => now()]);
    $member = OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $employeeUser->id,
        'role' => OrganizationRole::Employee,
    ]);

    $appointment = Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
    ]);
    app(TenantContext::class)->setOrganization($organization->id);
    $appointment->assignments()->create([
        'organization_id' => $organization->id,
        'organization_member_id' => $member->id,
        'assigned_at' => now(),
    ]);
    app(TenantContext::class)->markUnresolved();

    $this->actingAs($employeeUser)->get(route('appointments.edit', $appointment))->assertInertia(fn ($page) => $page
        ->component('appointments/edit')
        ->where('appointment.customer.name', $customer->name)
        ->where('appointment.customer.address', '12 rue des Lilas, 75011 Paris')
        ->where('appointment.customer.phone', '+33 6 12 34 56 78')
    );
});

it('never grants the employee a general route into the Customers module even though appointment data exposes contact details', function () {
    [$organization, , $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();
    $employeeUser = User::factory()->create(['email_verified_at' => now()]);

    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $employeeUser->id,
        'role' => OrganizationRole::Employee,
    ]);

    $this->actingAs($employeeUser)->get(route('customers.index'))->assertForbidden();
    $this->actingAs($employeeUser)->get(route('customers.edit', $customer))->assertForbidden();
});

it('denies an unassigned employee from seeing a given appointment (and therefore its customer contact details) entirely', function () {
    [$organization, , $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();
    $employeeUser = User::factory()->create(['email_verified_at' => now()]);

    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $employeeUser->id,
        'role' => OrganizationRole::Employee,
    ]);

    $appointment = Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
    ]);

    $this->actingAs($employeeUser)->get(route('appointments.edit', $appointment))->assertForbidden();
});

it('sets started_at server-side on the real start transition, independent of the scheduled time', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service));
    $appointment = Appointment::where('title', 'Intervention de test')->first();
    giveRequiredBeforeAfterPhotos($organization->id, $appointment);

    expect($appointment->started_at)->toBeNull();

    $this->actingAs($owner)->post(route('appointments.confirm', $appointment));
    $beforeStart = now();
    $this->actingAs($owner)->post(route('appointments.start', $appointment))->assertRedirect();

    $appointment->refresh();

    expect($appointment->started_at)->not->toBeNull()
        ->and($appointment->started_at->greaterThanOrEqualTo($beforeStart->subSecond()))->toBeTrue()
        ->and($appointment->completed_at)->toBeNull();
});

it('sets completed_at server-side on the real completion transition, after started_at', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service));
    $appointment = Appointment::where('title', 'Intervention de test')->first();
    giveRequiredBeforeAfterPhotos($organization->id, $appointment);

    $this->actingAs($owner)->post(route('appointments.confirm', $appointment));
    $this->actingAs($owner)->post(route('appointments.start', $appointment));
    $appointment->refresh();
    $startedAt = $appointment->started_at;

    $this->actingAs($owner)->post(route('appointments.complete', $appointment))->assertRedirect();

    $appointment->refresh();

    expect($appointment->completed_at)->not->toBeNull()
        ->and($appointment->started_at->equalTo($startedAt))->toBeTrue()
        ->and($appointment->completed_at->greaterThanOrEqualTo($appointment->started_at))->toBeTrue();
});

it('never modifies started_at/completed_at when a transition is refused', function () {
    [, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service));
    $appointment = Appointment::where('title', 'Intervention de test')->first();

    // scheduled -> completed est une transition interdite (il faut passer par in_progress) :
    // refusée dès la Policy (403), jamais une réponse de redirection.
    $this->actingAs($owner)->post(route('appointments.complete', $appointment))->assertForbidden();

    expect($appointment->refresh()->started_at)->toBeNull()
        ->and($appointment->refresh()->completed_at)->toBeNull()
        ->and($appointment->refresh()->status->value)->toBe('scheduled');
});

it('ignores any client-supplied started_at/completed_at value — only the server clock is ever used', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service));
    $appointment = Appointment::where('title', 'Intervention de test')->first();
    giveRequiredBeforeAfterPhotos($organization->id, $appointment);
    $this->actingAs($owner)->post(route('appointments.confirm', $appointment));

    $spoofed = '2099-01-01 00:00:00';

    $this->actingAs($owner)->post(route('appointments.start', $appointment), [
        'started_at' => $spoofed,
    ])->assertRedirect();

    $appointment->refresh();

    expect($appointment->started_at->format('Y'))->not->toBe('2099')
        ->and($appointment->started_at->isPast() || $appointment->started_at->isToday())->toBeTrue();
});

it('rejects a repeated start transition via the state machine, leaving the original started_at untouched', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service));
    $appointment = Appointment::where('title', 'Intervention de test')->first();
    giveRequiredBeforeAfterPhotos($organization->id, $appointment);
    $this->actingAs($owner)->post(route('appointments.confirm', $appointment));
    $this->actingAs($owner)->post(route('appointments.start', $appointment));

    $appointment->refresh();
    $firstStartedAt = $appointment->started_at;

    // in_progress -> in_progress est refusé dès la Policy (403, `canTransitionTo()`), avant même
    // d'atteindre la garde défensive `$locked->started_at ?? now()` de StartAppointment — double
    // protection.
    $this->actingAs($owner)->post(route('appointments.start', $appointment))->assertForbidden();

    expect($appointment->refresh()->started_at->equalTo($firstStartedAt))->toBeTrue()
        ->and($appointment->status->value)->toBe('in_progress');
});

it('keeps the full status history available alongside the real start/complete timestamps', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service));
    $appointment = Appointment::where('title', 'Intervention de test')->first();
    giveRequiredBeforeAfterPhotos($organization->id, $appointment);
    $this->actingAs($owner)->post(route('appointments.confirm', $appointment));
    $this->actingAs($owner)->post(route('appointments.start', $appointment));
    $this->actingAs($owner)->post(route('appointments.complete', $appointment));

    expect($appointment->statusHistory()->count())->toBe(4) // création + confirm + start + complete
        ->and($appointment->statusHistory()->where('new_status', 'in_progress')->exists())->toBeTrue()
        // Lot 1 : "complete" fait désormais passer par `awaiting_validation`, jamais directement
        // `completed` (voir `ValidateAppointment` pour l'étape de validation finale).
        ->and($appointment->statusHistory()->where('new_status', 'awaiting_validation')->exists())->toBeTrue();
});
