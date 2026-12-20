<?php

use App\Enums\OrganizationRole;
use App\Http\Requests\Appointments\StoreAppointmentPhotoRequest;
use App\Models\ActivityLog;
use App\Models\Appointment;
use App\Models\AppointmentPhoto;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Support\TenantContext;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

/**
 * Phase 7.1 (autorisation explicite du 2026-12-15) : gestion complète des photos d'intervention.
 * Réutilise `makeOwnerWithCustomerAndServiceForAppointments()` (AppointmentControllerTest.php).
 * `Storage::fake('local')` : aucun fichier réel n'est écrit sur disque pendant les tests.
 */
beforeEach(function () {
    Storage::fake('local');
});

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

function makeAssignedEmployeeForPhotos(int $organizationId, Appointment $appointment): User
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

it('allows the owner to upload multiple photos to an appointment, stored privately with server-generated names', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $appointment = Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
    ]);

    $photos = [
        UploadedFile::fake()->image('terrasse.jpg', 800, 600),
        UploadedFile::fake()->image('facade.png', 800, 600),
    ];

    $this->actingAs($owner)->post(route('appointments.photos.store', $appointment), ['photos' => $photos])
        ->assertRedirect();

    expect(AppointmentPhoto::where('appointment_id', $appointment->id)->count())->toBe(2);

    $stored = AppointmentPhoto::where('appointment_id', $appointment->id)->get();

    foreach ($stored as $photo) {
        expect($photo->path)->not->toContain('terrasse')
            ->and($photo->path)->not->toContain('facade')
            ->and($photo->disk)->toBe('local');
        Storage::disk('local')->assertExists($photo->path);
    }

    expect($stored->pluck('original_filename')->sort()->values()->all())->toBe(['facade.png', 'terrasse.jpg']);
    expect(ActivityLog::where('action', 'appointment.photo_uploaded')->where('subject_id', $appointment->id)->exists())->toBeTrue();
});

it('allows an assigned employee to upload photos to their own appointment', function () {
    [$organization, , $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $appointment = Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
    ]);
    $employee = makeAssignedEmployeeForPhotos($organization->id, $appointment);

    $this->actingAs($employee)->post(route('appointments.photos.store', $appointment), [
        'photos' => [UploadedFile::fake()->image('photo.jpg')],
    ])->assertRedirect();

    expect(AppointmentPhoto::where('appointment_id', $appointment->id)->count())->toBe(1);
});

it('denies an unassigned employee from uploading photos to an appointment', function () {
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

    $this->actingAs($employeeUser)->post(route('appointments.photos.store', $appointment), [
        'photos' => [UploadedFile::fake()->image('photo.jpg')],
    ])->assertForbidden();

    expect(AppointmentPhoto::where('appointment_id', $appointment->id)->count())->toBe(0);
});

it('rejects a non-image file', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $appointment = Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
    ]);

    $this->actingAs($owner)->post(route('appointments.photos.store', $appointment), [
        'photos' => [UploadedFile::fake()->create('document.pdf', 100, 'application/pdf')],
    ])->assertSessionHasErrors(['photos.0']);

    expect(AppointmentPhoto::where('appointment_id', $appointment->id)->count())->toBe(0);
});

it('rejects a photo larger than the configured size limit', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $appointment = Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
    ]);

    $tooLarge = UploadedFile::fake()->create('big.jpg', StoreAppointmentPhotoRequest::MAX_FILE_SIZE_KB + 1, 'image/jpeg');

    $this->actingAs($owner)->post(route('appointments.photos.store', $appointment), ['photos' => [$tooLarge]])
        ->assertSessionHasErrors(['photos.0']);

    expect(AppointmentPhoto::where('appointment_id', $appointment->id)->count())->toBe(0);
});

it('rejects exceeding the maximum number of files in a single upload', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $appointment = Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
    ]);

    $tooMany = array_map(
        fn ($i) => UploadedFile::fake()->image("photo{$i}.jpg"),
        range(1, StoreAppointmentPhotoRequest::MAX_FILES_PER_UPLOAD + 1),
    );

    $this->actingAs($owner)->post(route('appointments.photos.store', $appointment), ['photos' => $tooMany])
        ->assertSessionHasErrors(['photos']);

    expect(AppointmentPhoto::where('appointment_id', $appointment->id)->count())->toBe(0);
});

it('rejects uploads once the total photo count for the appointment reaches the documented limit', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    app(TenantContext::class)->setOrganization($organization->id);
    $appointment = Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
    ]);

    AppointmentPhoto::factory()->count(StoreAppointmentPhotoRequest::MAX_PHOTOS_PER_APPOINTMENT)->create([
        'organization_id' => $organization->id,
        'appointment_id' => $appointment->id,
    ]);
    app(TenantContext::class)->markUnresolved();

    $this->actingAs($owner)->post(route('appointments.photos.store', $appointment), [
        'photos' => [UploadedFile::fake()->image('one-more.jpg')],
    ])->assertSessionHasErrors(['photos']);

    expect(AppointmentPhoto::where('appointment_id', $appointment->id)->count())
        ->toBe(StoreAppointmentPhotoRequest::MAX_PHOTOS_PER_APPOINTMENT);
});

it('lets the owner and manager view a photo, but denies an unassigned employee', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();
    $managerUser = User::factory()->create(['email_verified_at' => now()]);
    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $managerUser->id,
        'role' => OrganizationRole::Manager,
    ]);
    $employeeUser = User::factory()->create(['email_verified_at' => now()]);
    OrganizationMember::factory()->create([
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
    $photo = AppointmentPhoto::factory()->create([
        'organization_id' => $organization->id,
        'appointment_id' => $appointment->id,
        'disk' => 'local',
        'path' => 'appointments/test/photo.jpg',
    ]);
    Storage::disk('local')->put($photo->path, 'fake-image-bytes');
    app(TenantContext::class)->markUnresolved();

    $this->actingAs($owner)->get(route('appointments.photos.show', [$appointment, $photo]))->assertOk();
    $this->actingAs($managerUser)->get(route('appointments.photos.show', [$appointment, $photo]))->assertOk();
    $this->actingAs($employeeUser)->get(route('appointments.photos.show', [$appointment, $photo]))->assertForbidden();
});

it('lets an assigned employee view a photo on their own appointment', function () {
    [$organization, , $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    app(TenantContext::class)->setOrganization($organization->id);
    $appointment = Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
    ]);
    $photo = AppointmentPhoto::factory()->create([
        'organization_id' => $organization->id,
        'appointment_id' => $appointment->id,
        'disk' => 'local',
        'path' => 'appointments/test/photo.jpg',
    ]);
    Storage::disk('local')->put($photo->path, 'fake-image-bytes');
    app(TenantContext::class)->markUnresolved();

    $employee = makeAssignedEmployeeForPhotos($organization->id, $appointment);

    $this->actingAs($employee)->get(route('appointments.photos.show', [$appointment, $photo]))->assertOk();
});

it('requires authentication to access a photo — never a public URL', function () {
    [$organization, , $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    app(TenantContext::class)->setOrganization($organization->id);
    $appointment = Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
    ]);
    $photo = AppointmentPhoto::factory()->create([
        'organization_id' => $organization->id,
        'appointment_id' => $appointment->id,
    ]);
    app(TenantContext::class)->markUnresolved();

    $this->get(route('appointments.photos.show', [$appointment, $photo]))->assertRedirect(route('login'));
});

it('allows the owner/manager to delete any photo, and removes the underlying file', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    app(TenantContext::class)->setOrganization($organization->id);
    $appointment = Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
    ]);
    $photo = AppointmentPhoto::factory()->create([
        'organization_id' => $organization->id,
        'appointment_id' => $appointment->id,
        'disk' => 'local',
        'path' => 'appointments/test/to-delete.jpg',
    ]);
    Storage::disk('local')->put($photo->path, 'fake-image-bytes');
    app(TenantContext::class)->markUnresolved();

    $this->actingAs($owner)->delete(route('appointments.photos.destroy', [$appointment, $photo]))->assertRedirect();

    expect(AppointmentPhoto::find($photo->id))->toBeNull();
    Storage::disk('local')->assertMissing($photo->path);
});

it('never allows an employee to delete any photo, not even one they uploaded themselves (Abiola, overrides the original Phase 7.1 decision)', function () {
    [$organization, , $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    app(TenantContext::class)->setOrganization($organization->id);
    $appointment = Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
    ]);
    app(TenantContext::class)->markUnresolved();

    $employee = makeAssignedEmployeeForPhotos($organization->id, $appointment);

    app(TenantContext::class)->setOrganization($organization->id);
    $ownPhoto = AppointmentPhoto::factory()->create([
        'organization_id' => $organization->id,
        'appointment_id' => $appointment->id,
        'uploaded_by' => $employee->id,
    ]);
    $othersPhoto = AppointmentPhoto::factory()->create([
        'organization_id' => $organization->id,
        'appointment_id' => $appointment->id,
        'uploaded_by' => null,
    ]);
    app(TenantContext::class)->markUnresolved();

    $this->actingAs($employee)->delete(route('appointments.photos.destroy', [$appointment, $ownPhoto]))->assertForbidden();
    expect(AppointmentPhoto::find($ownPhoto->id))->not->toBeNull();

    $this->actingAs($employee)->delete(route('appointments.photos.destroy', [$appointment, $othersPhoto]))->assertForbidden();
    expect(AppointmentPhoto::find($othersPhoto->id))->not->toBeNull();
});
