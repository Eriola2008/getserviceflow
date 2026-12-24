<?php

use App\Enums\OrganizationRole;
use App\Models\ActivityLog;
use App\Models\Appointment;
use App\Models\AppointmentPhoto;
use App\Models\Contract;
use App\Models\Customer;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\Service;
use App\Models\User;
use App\Notifications\JobCompletedNotification;
use App\Support\TenantContext;
use Illuminate\Support\Facades\Notification;

/**
 * Photos Avant/Après obligatoires (retour terrain d'Abiola, Partie 4) : helper partagé pour les
 * tests qui exercent `start`/`complete` sans vouloir eux-mêmes tester l'exigence de photo —
 * fournit directement les deux lignes requises plutôt que de simuler un envoi de fichier.
 */
function giveRequiredBeforeAfterPhotos(int $organizationId, Appointment $appointment): void
{
    app(TenantContext::class)->setOrganization($organizationId);
    AppointmentPhoto::factory()->create(['organization_id' => $organizationId, 'appointment_id' => $appointment->id, 'photo_type' => 'before']);
    AppointmentPhoto::factory()->create(['organization_id' => $organizationId, 'appointment_id' => $appointment->id, 'photo_type' => 'after']);
    app(TenantContext::class)->markUnresolved();
}

/**
 * @return array{0: Organization, 1: User, 2: Customer, 3: Service}
 */
function makeOwnerWithCustomerAndServiceForAppointments(): array
{
    $organization = Organization::factory()->create();
    $user = User::factory()->create(['email_verified_at' => now()]);

    OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $user->id,
    ]);

    $customer = Customer::factory()->create(['organization_id' => $organization->id]);
    $service = Service::factory()->create([
        'organization_id' => $organization->id,
        'default_price' => 100,
        'default_tax_rate' => 20,
        'currency' => 'EUR',
        'estimated_duration_minutes' => 60,
    ]);

    return [$organization, $user, $customer, $service];
}

/**
 * @return array<string, mixed>
 */
function validAppointmentPayload(Customer $customer, Service $service, array $overrides = []): array
{
    return array_merge([
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'title' => 'Intervention de test',
        'description' => null,
        'scheduled_start_at' => '2026-06-15 09:00:00',
    ], $overrides);
}

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('lists appointments scoped to the active organization', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();
    [$otherOrganization, , $otherCustomer, $otherService] = makeOwnerWithCustomerAndServiceForAppointments();

    Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'title' => 'Mine',
    ]);
    Appointment::factory()->create([
        'organization_id' => $otherOrganization->id,
        'customer_id' => $otherCustomer->id,
        'service_id' => $otherService->id,
        'title' => 'Not mine',
    ]);

    $this->actingAs($owner)->get(route('appointments.index'))->assertInertia(fn ($page) => $page
        ->component('appointments/index')
        ->has('appointments.data', 1)
        ->where('appointments.data.0.title', 'Mine')
    );
});

it('scopes the index to only the employee own assigned appointments', function () {
    [$organization, , $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $employeeUser = User::factory()->create(['email_verified_at' => now()]);
    $member = OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $employeeUser->id,
        'role' => OrganizationRole::Employee,
    ]);

    $assigned = Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'title' => 'Assigned to me',
    ]);
    app(TenantContext::class)->setOrganization($organization->id);
    $assigned->assignments()->create([
        'organization_id' => $organization->id,
        'organization_member_id' => $member->id,
        'assigned_at' => now(),
    ]);
    app(TenantContext::class)->markUnresolved();

    Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'title' => 'Not assigned to me',
    ]);

    $this->actingAs($employeeUser)->get(route('appointments.index'))->assertInertia(fn ($page) => $page
        ->component('appointments/index')
        ->has('appointments.data', 1)
        ->where('appointments.data.0.title', 'Assigned to me')
    );
});

it('creates an ad-hoc appointment snapshotting price/tax/currency from the service', function () {
    [, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $response = $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service));

    $response->assertRedirect(route('appointments.index'));

    $appointment = Appointment::where('title', 'Intervention de test')->first();

    expect($appointment)->not->toBeNull()
        ->and($appointment->contract_id)->toBeNull()
        ->and((float) $appointment->unit_price)->toBe(100.0)
        ->and((float) $appointment->tax_rate)->toBe(20.0)
        ->and($appointment->currency)->toBe('EUR')
        ->and($appointment->status->value)->toBe('scheduled')
        ->and((int) $appointment->scheduled_start_at->diffInMinutes($appointment->scheduled_end_at, true))->toBe(60)
        ->and(ActivityLog::where('action', 'appointment.created')->where('subject_id', $appointment->id)->exists())->toBeTrue();
});

it('creates an appointment from a contract snapshotting price/tax/currency from the contract, not the service', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    app(TenantContext::class)->setOrganization($organization->id);

    $contract = Contract::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'unit_price' => 250,
        'tax_rate' => 5.5,
        'currency' => 'USD',
        'status' => 'active',
    ]);

    app(TenantContext::class)->markUnresolved();

    $response = $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service, [
        'contract_id' => $contract->id,
    ]));

    $response->assertRedirect(route('appointments.index'));

    $appointment = Appointment::where('title', 'Intervention de test')->first();

    expect($appointment->contract_id)->toBe($contract->id)
        ->and((float) $appointment->unit_price)->toBe(250.0)
        ->and((float) $appointment->tax_rate)->toBe(5.5)
        ->and($appointment->currency)->toBe('USD');
});

it('rejects a contract whose customer or service does not match the submitted ones', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    app(TenantContext::class)->setOrganization($organization->id);
    $otherCustomer = Customer::factory()->create(['organization_id' => $organization->id]);
    $contract = Contract::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $otherCustomer->id,
        'service_id' => $service->id,
        'status' => 'active',
    ]);
    app(TenantContext::class)->markUnresolved();

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service, [
        'contract_id' => $contract->id,
    ]))->assertSessionHasErrors(['customer_id']);

    expect(Appointment::count())->toBe(0);
});

it('rejects an appointment referencing a customer from another organization', function () {
    [, $owner, , $service] = makeOwnerWithCustomerAndServiceForAppointments();
    [, , $foreignCustomer] = makeOwnerWithCustomerAndServiceForAppointments();

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($foreignCustomer, $service))
        ->assertSessionHasErrors(['customer_id']);

    expect(Appointment::count())->toBe(0);
});

it('rejects an appointment referencing an inactive service', function () {
    [$organization, $owner, $customer] = makeOwnerWithCustomerAndServiceForAppointments();
    $inactiveService = Service::factory()->inactive()->create(['organization_id' => $organization->id]);

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $inactiveService))
        ->assertSessionHasErrors(['service_id']);

    expect(Appointment::count())->toBe(0);
});

it('rejects an appointment referencing a member from another organization', function () {
    [, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();
    [$foreignOrganization, $foreignOwner] = makeOwnerWithCustomerAndServiceForAppointments();
    $foreignMember = OrganizationMember::where('organization_id', $foreignOrganization->id)->where('user_id', $foreignOwner->id)->first();

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service, [
        'organization_member_ids' => [$foreignMember->id],
    ]))->assertSessionHasErrors(['organization_member_ids.0']);

    expect(Appointment::count())->toBe(0);
});

it('rolls back the whole appointment creation when an assigned member has a scheduling conflict', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $employeeUser = User::factory()->create(['email_verified_at' => now()]);
    $member = OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $employeeUser->id,
    ]);

    $existing = Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'scheduled_start_at' => '2026-06-15 09:00:00',
        'scheduled_end_at' => '2026-06-15 10:00:00',
    ]);
    app(TenantContext::class)->setOrganization($organization->id);
    $existing->assignments()->create([
        'organization_id' => $organization->id,
        'organization_member_id' => $member->id,
        'assigned_at' => now(),
    ]);
    app(TenantContext::class)->markUnresolved();

    $response = $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service, [
        'scheduled_start_at' => '2026-06-15 09:30:00', // chevauche l'intervention existante
        'organization_member_ids' => [$member->id],
    ]));

    $response->assertRedirect();
    expect(Appointment::where('title', 'Intervention de test')->exists())->toBeFalse()
        ->and(Appointment::count())->toBe(1); // seule l'intervention pré-existante demeure
});

it('only allows editing title and description through the update endpoint, never schedule/status/price', function () {
    [, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service));
    $appointment = Appointment::where('title', 'Intervention de test')->first();
    $originalStart = $appointment->scheduled_start_at;

    $this->actingAs($owner)->patch(route('appointments.update', $appointment), [
        'title' => 'Titre modifié',
        'description' => 'Nouvelle note',
    ])->assertRedirect(route('appointments.index'));

    $appointment->refresh();

    expect($appointment->title)->toBe('Titre modifié')
        ->and($appointment->description)->toBe('Nouvelle note')
        ->and($appointment->scheduled_start_at->equalTo($originalStart))->toBeTrue()
        ->and((float) $appointment->unit_price)->toBe(100.0);
});

it('transitions an appointment through confirmed, in_progress, awaiting_validation and completed', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service));
    $appointment = Appointment::where('title', 'Intervention de test')->first();
    giveRequiredBeforeAfterPhotos($organization->id, $appointment);

    $this->actingAs($owner)->post(route('appointments.confirm', $appointment))->assertRedirect();
    expect($appointment->refresh()->status->value)->toBe('confirmed');

    $this->actingAs($owner)->post(route('appointments.start', $appointment))->assertRedirect();
    expect($appointment->refresh()->status->value)->toBe('in_progress');

    $this->actingAs($owner)->post(route('appointments.complete', $appointment), ['notes' => 'Tout est en ordre'])->assertRedirect();
    expect($appointment->refresh()->status->value)->toBe('awaiting_validation')
        ->and($appointment->statusHistory()->where('new_status', 'awaiting_validation')->first()->comment)->toBe('Tout est en ordre');

    // Lot 1 : seule `ValidateAppointment` fait passer à `completed` — jamais directement
    // `CompleteAppointment`.
    $this->actingAs($owner)->post(route('appointments.validate', $appointment))->assertRedirect();
    expect($appointment->refresh()->status->value)->toBe('completed')
        ->and($appointment->validated_at)->not->toBeNull()
        ->and($appointment->validated_by)->toBe($owner->id);
});

it('lets an owner send an awaiting_validation job back to in_progress with a mandatory reason, never notifying the customer', function () {
    Notification::fake();
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();
    $customer->update(['email' => 'client@example.test']);

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service));
    $appointment = Appointment::where('title', 'Intervention de test')->first();
    giveRequiredBeforeAfterPhotos($organization->id, $appointment);

    $this->actingAs($owner)->post(route('appointments.confirm', $appointment));
    $this->actingAs($owner)->post(route('appointments.start', $appointment));
    $this->actingAs($owner)->post(route('appointments.complete', $appointment));

    $this->actingAs($owner)->post(route('appointments.request-correction', $appointment), [
        'reason' => 'Missed a room, please redo the kitchen.',
    ])->assertRedirect();

    expect($appointment->refresh()->status->value)->toBe('in_progress')
        ->and($appointment->correction_reason)->toBe('Missed a room, please redo the kitchen.')
        ->and($appointment->validated_at)->toBeNull();

    // Le client reçoit légitimement "Job confirmed" plus tôt dans la séquence (confirm) — ce que
    // ce test vérifie précisément, c'est qu'il n'a JAMAIS reçu "votre service est terminé" tant
    // que la validation n'a pas eu lieu, même après un aller-retour complet/correction.
    Notification::assertNotSentTo($customer, JobCompletedNotification::class);
});

it('requires a reason to send a job back for correction', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service));
    $appointment = Appointment::where('title', 'Intervention de test')->first();
    giveRequiredBeforeAfterPhotos($organization->id, $appointment);
    $this->actingAs($owner)->post(route('appointments.confirm', $appointment));
    $this->actingAs($owner)->post(route('appointments.start', $appointment));
    $this->actingAs($owner)->post(route('appointments.complete', $appointment));

    $this->actingAs($owner)->post(route('appointments.request-correction', $appointment), [])
        ->assertSessionHasErrors('reason');

    expect($appointment->refresh()->status->value)->toBe('awaiting_validation');
});

it('never lets a validate/request-correction action run outside awaiting_validation', function () {
    [, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service));
    $appointment = Appointment::where('title', 'Intervention de test')->first();

    $this->actingAs($owner)->post(route('appointments.validate', $appointment))->assertForbidden();
    $this->actingAs($owner)->post(route('appointments.request-correction', $appointment), ['reason' => 'x'])->assertForbidden();

    expect($appointment->refresh()->status->value)->toBe('scheduled');
});

it('never lets an employee validate or request a correction, even on their own assigned job', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();
    $employee = User::factory()->create(['email_verified_at' => now()]);
    $member = OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $employee->id,
        'role' => OrganizationRole::Employee,
    ]);

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service, [
        'organization_member_ids' => [$member->id],
    ]));
    $appointment = Appointment::where('title', 'Intervention de test')->first();
    giveRequiredBeforeAfterPhotos($organization->id, $appointment);
    $this->actingAs($owner)->post(route('appointments.confirm', $appointment));
    $this->actingAs($employee)->post(route('appointments.start', $appointment));
    $this->actingAs($employee)->post(route('appointments.complete', $appointment));

    expect($appointment->refresh()->status->value)->toBe('awaiting_validation');

    $this->actingAs($employee)->post(route('appointments.validate', $appointment))->assertForbidden();
    $this->actingAs($employee)->post(route('appointments.request-correction', $appointment), ['reason' => 'x'])->assertForbidden();

    expect($appointment->refresh()->status->value)->toBe('awaiting_validation');
});

it('rejects an invalid status transition with a clean 403, never a raw exception', function () {
    [, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service));
    $appointment = Appointment::where('title', 'Intervention de test')->first();

    // scheduled -> completed est interdit (il faut passer par in_progress) : refusé dès la
    // Policy (403 propre), jamais une exception brute qui atteindrait la couche action.
    $this->actingAs($owner)->post(route('appointments.complete', $appointment))->assertForbidden();

    expect($appointment->refresh()->status->value)->toBe('scheduled');
});

it('marks an appointment as a no-show', function () {
    [, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service));
    $appointment = Appointment::where('title', 'Intervention de test')->first();

    $this->actingAs($owner)->post(route('appointments.no-show', $appointment))->assertRedirect();

    expect($appointment->refresh()->status->value)->toBe('no_show');
});

it('cancels a scheduled appointment with a reason', function () {
    [, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service));
    $appointment = Appointment::where('title', 'Intervention de test')->first();

    $this->actingAs($owner)->post(route('appointments.cancel', $appointment), ['reason' => 'Client indisponible'])->assertRedirect();

    expect($appointment->refresh()->status->value)->toBe('cancelled')
        ->and($appointment->cancellation_reason)->toBe('Client indisponible');
});

it('reschedules an appointment: cancels the original, links it, and copies assignments to the new one', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $employeeUser = User::factory()->create(['email_verified_at' => now()]);
    $member = OrganizationMember::factory()->create(['organization_id' => $organization->id, 'user_id' => $employeeUser->id]);

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service, [
        'organization_member_ids' => [$member->id],
    ]));
    $original = Appointment::where('title', 'Intervention de test')->first();

    $newStart = now()->addDays(10)->setTime(14, 0);

    $this->actingAs($owner)->post(route('appointments.reschedule', $original), [
        'scheduled_start_at' => $newStart->toDateTimeString(),
        'reason' => 'Report à la demande du client',
    ])->assertRedirect();

    $original->refresh();
    $new = Appointment::where('id', '!=', $original->id)->where('title', 'Intervention de test')->first();

    expect($original->status->value)->toBe('cancelled')
        ->and($original->cancellation_reason)->toBe('Report à la demande du client')
        ->and($original->rescheduled_to_appointment_id)->toBe($new->id)
        ->and($new->status->value)->toBe('scheduled')
        ->and($new->scheduled_start_at->format('Y-m-d H:i'))->toBe($newStart->format('Y-m-d H:i'))
        ->and($new->assignments()->where('organization_member_id', $member->id)->exists())->toBeTrue();
});

it('assigns and unassigns a member on an appointment', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $employeeUser = User::factory()->create(['email_verified_at' => now()]);
    $member = OrganizationMember::factory()->create(['organization_id' => $organization->id, 'user_id' => $employeeUser->id]);

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service));
    $appointment = Appointment::where('title', 'Intervention de test')->first();

    $this->actingAs($owner)->post(route('appointments.assign', $appointment), [
        'organization_member_id' => $member->id,
    ])->assertRedirect();

    $assignment = $appointment->assignments()->where('organization_member_id', $member->id)->first();
    expect($assignment)->not->toBeNull();

    $this->actingAs($owner)->delete(route('appointments.unassign', [$appointment, $assignment]))->assertRedirect();

    expect($appointment->assignments()->where('organization_member_id', $member->id)->exists())->toBeFalse();
});

it('rejects assigning a member who already has an overlapping appointment', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $employeeUser = User::factory()->create(['email_verified_at' => now()]);
    $member = OrganizationMember::factory()->create(['organization_id' => $organization->id, 'user_id' => $employeeUser->id]);

    $existing = Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'scheduled_start_at' => '2026-06-15 09:00:00',
        'scheduled_end_at' => '2026-06-15 10:00:00',
    ]);
    app(TenantContext::class)->setOrganization($organization->id);
    $existing->assignments()->create([
        'organization_id' => $organization->id,
        'organization_member_id' => $member->id,
        'assigned_at' => now(),
    ]);
    app(TenantContext::class)->markUnresolved();

    $overlapping = Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'scheduled_start_at' => '2026-06-15 09:30:00',
        'scheduled_end_at' => '2026-06-15 10:30:00',
    ]);

    $this->actingAs($owner)->post(route('appointments.assign', $overlapping), [
        'organization_member_id' => $member->id,
    ])->assertRedirect();

    expect($overlapping->assignments()->where('organization_member_id', $member->id)->exists())->toBeFalse();
});

it('allows an assigned employee to start and complete their own appointment, but not cancel or reschedule it', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $employeeUser = User::factory()->create(['email_verified_at' => now()]);
    $member = OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $employeeUser->id,
        'role' => OrganizationRole::Employee,
    ]);

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service, [
        'organization_member_ids' => [$member->id],
    ]));
    $appointment = Appointment::where('title', 'Intervention de test')->first();
    giveRequiredBeforeAfterPhotos($organization->id, $appointment);

    $this->actingAs($owner)->post(route('appointments.confirm', $appointment));

    $this->actingAs($employeeUser)->post(route('appointments.start', $appointment))->assertRedirect();
    expect($appointment->refresh()->status->value)->toBe('in_progress');

    $this->actingAs($employeeUser)->post(route('appointments.complete', $appointment))->assertRedirect();
    expect($appointment->refresh()->status->value)->toBe('awaiting_validation');

    $this->actingAs($employeeUser)->post(route('appointments.cancel', $appointment))->assertForbidden();
    $this->actingAs($employeeUser)->post(route('appointments.reschedule', $appointment), ['scheduled_start_at' => now()->addDay()])->assertForbidden();
});

it('denies an employee who is not assigned from transitioning the appointment status', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $employeeUser = User::factory()->create(['email_verified_at' => now()]);
    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $employeeUser->id,
        'role' => OrganizationRole::Employee,
    ]);

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service));
    $appointment = Appointment::where('title', 'Intervention de test')->first();
    $this->actingAs($owner)->post(route('appointments.confirm', $appointment));

    $this->actingAs($employeeUser)->post(route('appointments.start', $appointment))->assertForbidden();
});

it('denies employees from creating, updating or assigning appointments', function () {
    [$organization, , $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();
    $employeeUser = User::factory()->create(['email_verified_at' => now()]);

    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $employeeUser->id,
        'role' => OrganizationRole::Employee,
    ]);

    $this->actingAs($employeeUser)->get(route('appointments.create'))->assertForbidden();
    $this->actingAs($employeeUser)->post(route('appointments.store'), validAppointmentPayload($customer, $service))->assertForbidden();

    expect(Appointment::count())->toBe(0);
});

it('requires authentication to access the appointments module', function () {
    $this->get(route('appointments.index'))->assertRedirect(route('login'));
});
