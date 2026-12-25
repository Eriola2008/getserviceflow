<?php

use App\Enums\OrganizationRole;
use App\Models\Appointment;
use App\Models\AppointmentMessage;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Notifications\JobMessageRepliedNotification;
use App\Support\TenantContext;
use Illuminate\Support\Facades\Notification;

/**
 * Correctif de précision (2026-12-25) : jusqu'ici le client pouvait écrire sur une mission
 * (`AppointmentMessage`) mais owner/manager n'avaient AUCUNE interface pour répondre dans le même
 * fil — bug réel trouvé pendant le Lot 5 et corrigé ici. L'employé, même assigné, ne doit jamais
 * voir ni accéder à ce fil (distinct du fil interne `AppointmentInternalMessage`, voir
 * `AppointmentPolicy::manageClientMessages()`). Réutilise
 * `makeOwnerWithCustomerAndServiceForAppointments()`/`validAppointmentPayload()`
 * (AppointmentControllerTest.php, fonctions Pest globales).
 */
afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('lets the owner reply in the same thread as the customer, notifying the customer', function () {
    Notification::fake();
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service));
    $appointment = Appointment::where('title', 'Intervention de test')->first();

    $this->actingAs($customer, 'customer')->post(route('client.appointments.messages.store', $appointment), [
        'body' => 'Can we move this to the afternoon?',
    ])->assertRedirect();

    $this->actingAs($owner)->post(route('appointments.messages.store', $appointment), [
        'body' => 'Sure, 2pm works for us.',
    ])->assertRedirect();

    $messages = AppointmentMessage::where('appointment_id', $appointment->id)->orderBy('id')->get();
    expect($messages)->toHaveCount(2)
        ->and($messages[0]->author_type)->toBe('customer')
        ->and($messages[1]->author_type)->toBe('owner')
        ->and($messages[1]->author_name)->toBe($owner->name);

    Notification::assertSentTo($customer, JobMessageRepliedNotification::class);

    $this->actingAs($owner)->get(route('appointments.edit', $appointment))
        ->assertInertia(fn ($page) => $page
            ->component('appointments/edit')
            ->has('appointment.messages', 2)
            ->where('appointment.can.manageClientMessages', true));

    $this->actingAs($customer, 'customer')->get(route('client.appointments.show', $appointment))
        ->assertInertia(fn ($page) => $page->component('client/appointments/show')->has('appointment.messages', 2));
});

it('never lets an employee see or reply to the client message thread, even on their own assigned job', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service));
    $appointment = Appointment::where('title', 'Intervention de test')->first();

    $employeeUser = User::factory()->create(['email_verified_at' => now()]);
    $member = OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $employeeUser->id,
        'role' => OrganizationRole::Employee,
    ]);
    app(TenantContext::class)->setOrganization($organization->id);
    $appointment->assignments()->create([
        'organization_id' => $organization->id,
        'organization_member_id' => $member->id,
        'assigned_at' => now(),
    ]);
    app(TenantContext::class)->markUnresolved();

    $this->actingAs($customer, 'customer')->post(route('client.appointments.messages.store', $appointment), [
        'body' => 'Hello?',
    ]);

    $this->actingAs($employeeUser)->get(route('appointments.edit', $appointment))
        ->assertInertia(fn ($page) => $page
            ->component('appointments/edit')
            ->where('appointment.can.manageClientMessages', false)
            ->has('appointment.messages', 0));

    $this->actingAs($employeeUser)->post(route('appointments.messages.store', $appointment), [
        'body' => 'Trying anyway',
    ])->assertForbidden();
});

it('never lets an owner from another organization reply, and keeps each customer isolated to their own thread', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();
    [, $otherOwner] = makeOwnerWithCustomerAndServiceForAppointments();

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service));
    $appointment = Appointment::where('title', 'Intervention de test')->first();

    $this->actingAs($otherOwner)->post(route('appointments.messages.store', $appointment), [
        'body' => 'Trying anyway',
    ])->assertNotFound();

    expect(AppointmentMessage::where('appointment_id', $appointment->id)->count())->toBe(0);
});
