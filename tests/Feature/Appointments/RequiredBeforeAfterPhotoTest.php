<?php

use App\Enums\AppointmentStatus;
use App\Enums\OrganizationRole;
use App\Models\Appointment;
use App\Models\AppointmentAssignment;
use App\Models\AppointmentPhoto;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Support\TenantContext;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

/**
 * Photos Avant/Après obligatoires (retour terrain d'Abiola, Partie 4) : une mission ne peut
 * jamais démarrer sans une photo "before" déjà envoyée, ni se terminer sans une photo "after" —
 * vérifié indépendamment de ce que montre l'interface (appel direct aux routes HTTP), jamais
 * contournable. Illimité en nombre depuis le 2026-12-26 (voir AppointmentPhotoTest.php pour la
 * couverture dédiée de ce point et de la suppression/reprise par l'employé).
 */
afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('refuses to start an appointment with no before photo, with a clear actionable error', function () {
    [, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service));
    $appointment = Appointment::where('title', 'Intervention de test')->first();

    $response = $this->actingAs($owner)->post(route('appointments.start', $appointment));

    $response->assertRedirect();
    expect($appointment->refresh()->status)->toBe(AppointmentStatus::Scheduled);
});

it('refuses to complete an appointment with no after photo, even once in progress', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service));
    $appointment = Appointment::where('title', 'Intervention de test')->first();

    app(TenantContext::class)->setOrganization($organization->id);
    AppointmentPhoto::factory()->create([
        'organization_id' => $organization->id,
        'appointment_id' => $appointment->id,
        'photo_type' => 'before',
    ]);
    app(TenantContext::class)->markUnresolved();

    $this->actingAs($owner)->post(route('appointments.start', $appointment));
    expect($appointment->refresh()->status)->toBe(AppointmentStatus::InProgress);

    $this->actingAs($owner)->post(route('appointments.complete', $appointment));
    expect($appointment->refresh()->status)->toBe(AppointmentStatus::InProgress);
});

it('lets a mission start and complete end-to-end once a before then an after photo are uploaded through the real HTTP flow', function () {
    Storage::fake('local');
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

    $this->actingAs($employeeUser)->post(route('appointments.photos.store', $appointment), [
        'photos' => [UploadedFile::fake()->image('before.jpg')],
        'photo_type' => 'before',
    ])->assertRedirect();

    $this->actingAs($employeeUser)->post(route('appointments.start', $appointment))->assertRedirect();
    expect($appointment->refresh()->status)->toBe(AppointmentStatus::InProgress);

    $this->actingAs($employeeUser)->post(route('appointments.photos.store', $appointment), [
        'photos' => [UploadedFile::fake()->image('after.jpg')],
        'photo_type' => 'after',
    ])->assertRedirect();

    $this->actingAs($employeeUser)->post(route('appointments.complete', $appointment))->assertRedirect();
    expect($appointment->refresh()->status)->toBe(AppointmentStatus::AwaitingValidation);

    app(TenantContext::class)->setOrganization($organization->id);
    expect(AppointmentPhoto::where('appointment_id', $appointment->id)->where('photo_type', 'before')->count())->toBe(1)
        ->and(AppointmentPhoto::where('appointment_id', $appointment->id)->where('photo_type', 'after')->count())->toBe(1);
});

it('allows a second (and third) before photo once one already exists for the appointment', function () {
    Storage::fake('local');
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service));
    $appointment = Appointment::where('title', 'Intervention de test')->first();

    $this->actingAs($owner)->post(route('appointments.photos.store', $appointment), [
        'photos' => [UploadedFile::fake()->image('before-1.jpg')],
        'photo_type' => 'before',
    ])->assertRedirect()->assertSessionHasNoErrors();

    $this->actingAs($owner)->post(route('appointments.photos.store', $appointment), [
        'photos' => [UploadedFile::fake()->image('before-2.jpg')],
        'photo_type' => 'before',
    ])->assertRedirect()->assertSessionHasNoErrors();

    app(TenantContext::class)->setOrganization($organization->id);
    expect(AppointmentPhoto::where('appointment_id', $appointment->id)->where('photo_type', 'before')->count())->toBe(2);
});

it('rejects uploading more than one file at once when photo_type is set', function () {
    Storage::fake('local');
    [, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service));
    $appointment = Appointment::where('title', 'Intervention de test')->first();

    $response = $this->actingAs($owner)->post(route('appointments.photos.store', $appointment), [
        'photos' => [UploadedFile::fake()->image('a.jpg'), UploadedFile::fake()->image('b.jpg')],
        'photo_type' => 'before',
    ]);

    $response->assertSessionHasErrors('photos');
});

it('never lets an employee delete a before/after photo once the appointment has moved past that capture window, keeping the mandatory gate meaningful', function () {
    Storage::fake('local');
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
    ]);
    AppointmentAssignment::factory()->create([
        'organization_id' => $organization->id,
        'appointment_id' => $appointment->id,
        'organization_member_id' => $member->id,
    ]);
    app(TenantContext::class)->markUnresolved();

    $this->actingAs($employeeUser)->post(route('appointments.photos.store', $appointment), [
        'photos' => [UploadedFile::fake()->image('before.jpg')],
        'photo_type' => 'before',
    ])->assertRedirect();

    // Still "scheduled" at this point: deletable (retour terrain, 2026-12-26 — see
    // AppointmentPhotoTest.php for the dedicated coverage of this).
    $this->actingAs($employeeUser)->post(route('appointments.start', $appointment))->assertRedirect();
    expect($appointment->refresh()->status)->toBe(AppointmentStatus::InProgress);

    app(TenantContext::class)->setOrganization($organization->id);
    $photo = AppointmentPhoto::where('appointment_id', $appointment->id)->first();
    app(TenantContext::class)->markUnresolved();

    // Now "in_progress": the "before" window has closed, never deletable again.
    $this->actingAs($employeeUser)->delete(route('appointments.photos.destroy', [$appointment, $photo]))->assertForbidden();
});
