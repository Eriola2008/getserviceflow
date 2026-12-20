<?php

use App\Actions\Appointments\CreateAppointment;
use App\Models\Appointment;
use App\Models\AppointmentPhoto;
use App\Models\Customer;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\Service;
use App\Models\User;
use App\Support\TenantContext;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Database\QueryException;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

function makeOrganizationWithOwnerForAppointments(string $name): array
{
    $organization = Organization::factory()->create(['name' => $name]);
    $user = User::factory()->create();

    $member = OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $user->id,
    ]);

    return [$organization, $user, $member];
}

beforeEach(function () {
    [$this->orgA, $this->ownerA, $this->memberA] = makeOrganizationWithOwnerForAppointments('Appointments Org A');
    [$this->orgB, $this->ownerB, $this->memberB] = makeOrganizationWithOwnerForAppointments('Appointments Org B');

    $this->customerA = Customer::factory()->create(['organization_id' => $this->orgA->id]);
    $this->serviceA = Service::factory()->create(['organization_id' => $this->orgA->id]);
    $this->customerB = Customer::factory()->create(['organization_id' => $this->orgB->id]);
    $this->serviceB = Service::factory()->create(['organization_id' => $this->orgB->id]);

    $this->appointmentA = Appointment::factory()->create([
        'organization_id' => $this->orgA->id,
        'customer_id' => $this->customerA->id,
        'service_id' => $this->serviceA->id,
    ]);

    $this->appointmentB = Appointment::factory()->create([
        'organization_id' => $this->orgB->id,
        'customer_id' => $this->customerB->id,
        'service_id' => $this->serviceB->id,
    ]);
});

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('fails closed when no tenant context is resolved: no appointment is returned', function () {
    app(TenantContext::class)->markUnresolved();

    expect(Appointment::count())->toBe(0);
});

it('returns only the active organization appointments when context is resolved', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);

    $appointments = Appointment::all();

    expect($appointments)->toHaveCount(1)
        ->and($appointments->first()->id)->toBe($this->appointmentA->id);
});

it('cannot find another organization appointment by direct identifier', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);

    expect(Appointment::find($this->appointmentB->id))->toBeNull();
});

it('policy denies viewing another organization appointment even with a correct id', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);

    expect($this->ownerA->can('view', $this->appointmentB))->toBeFalse();
});

it('switching context between two simulated requests never leaks the previous organization', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);
    expect(Appointment::all()->pluck('id'))->toEqual(collect([$this->appointmentA->id]));

    app(TenantContext::class)->markUnresolved();

    app(TenantContext::class)->setOrganization($this->orgB->id);
    expect(Appointment::all()->pluck('id'))->toEqual(collect([$this->appointmentB->id]));
});

it('http requests cannot access another organization appointment via its route', function () {
    $this->actingAs($this->ownerA);
    session(['current_organization_id' => $this->orgA->id]);

    $this->get(route('appointments.edit', $this->appointmentB))->assertNotFound();
});

it('the composite FK still rejects a cross-organization customer_id even if application-level validation is bypassed', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);

    expect(fn () => app(CreateAppointment::class)->handle($this->ownerA, [
        'customer_id' => $this->customerB->id, // appartient à l'organisation B
        'service_id' => $this->serviceA->id,
        'title' => 'Intervention frauduleuse',
        'scheduled_start_at' => now()->addDay(),
    ]))->toThrow(QueryException::class);
});

/**
 * Contrairement à `customer_id` (jamais relu par `CreateAppointment`, transmis tel quel jusqu'à
 * l'insertion — seconde ligne de défense : la FK composite), `service_id` est d'abord relu via
 * `Service::findOrFail()`, scopé par organisation : un identifiant d'une autre organisation échoue
 * donc dès cette relecture, avant même d'atteindre la contrainte base de données.
 */
it('rejects a cross-organization service_id before even reaching the database, via the scoped Eloquent lookup', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);

    expect(fn () => app(CreateAppointment::class)->handle($this->ownerA, [
        'customer_id' => $this->customerA->id,
        'service_id' => $this->serviceB->id, // appartient à l'organisation B
        'title' => 'Intervention frauduleuse',
        'scheduled_start_at' => now()->addDay(),
    ]))->toThrow(ModelNotFoundException::class);
});

it('the composite FK still rejects a cross-organization organization_member_id even if application-level validation is bypassed', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);

    expect(fn () => app(CreateAppointment::class)->handle($this->ownerA, [
        'customer_id' => $this->customerA->id,
        'service_id' => $this->serviceA->id,
        'title' => 'Intervention frauduleuse',
        'scheduled_start_at' => now()->addDay(),
        'organization_member_ids' => [$this->memberB->id], // appartient à l'organisation B
    ]))->toThrow(QueryException::class);

    expect(Appointment::withoutGlobalScopes()->where('title', 'Intervention frauduleuse')->exists())->toBeFalse();
});

// --- Phase 7.1 : photos d'intervention (autorisation explicite du 2026-12-15) ---

it('fails closed on appointment photos when no tenant context is resolved', function () {
    Storage::fake('local');

    app(TenantContext::class)->setOrganization($this->orgA->id);
    AppointmentPhoto::factory()->create([
        'organization_id' => $this->orgA->id,
        'appointment_id' => $this->appointmentA->id,
    ]);
    app(TenantContext::class)->markUnresolved();

    expect(AppointmentPhoto::count())->toBe(0);
});

it('cannot find another organization appointment photo by direct identifier', function () {
    Storage::fake('local');

    app(TenantContext::class)->setOrganization($this->orgB->id);
    $photoB = AppointmentPhoto::factory()->create([
        'organization_id' => $this->orgB->id,
        'appointment_id' => $this->appointmentB->id,
    ]);
    app(TenantContext::class)->markUnresolved();

    app(TenantContext::class)->setOrganization($this->orgA->id);
    expect(AppointmentPhoto::find($photoB->id))->toBeNull();
});

it('policy denies viewing or deleting another organization appointment photo even with a correct id', function () {
    Storage::fake('local');

    app(TenantContext::class)->setOrganization($this->orgB->id);
    $photoB = AppointmentPhoto::factory()->create([
        'organization_id' => $this->orgB->id,
        'appointment_id' => $this->appointmentB->id,
    ]);
    app(TenantContext::class)->markUnresolved();

    app(TenantContext::class)->setOrganization($this->orgA->id);
    expect($this->ownerA->can('view', $photoB))->toBeFalse()
        ->and($this->ownerA->can('delete', $photoB))->toBeFalse();
});

it('http requests cannot upload, view or delete a photo on another organization appointment', function () {
    Storage::fake('local');

    app(TenantContext::class)->setOrganization($this->orgB->id);
    $photoB = AppointmentPhoto::factory()->create([
        'organization_id' => $this->orgB->id,
        'appointment_id' => $this->appointmentB->id,
        'disk' => 'local',
        'path' => 'appointments/test/cross-org.jpg',
    ]);
    Storage::disk('local')->put($photoB->path, 'fake-image-bytes');
    app(TenantContext::class)->markUnresolved();

    $this->actingAs($this->ownerA);
    session(['current_organization_id' => $this->orgA->id]);

    $this->post(route('appointments.photos.store', $this->appointmentB), [
        'photos' => [UploadedFile::fake()->image('intrusion.jpg')],
    ])->assertNotFound();

    $this->get(route('appointments.photos.show', [$this->appointmentB, $photoB]))->assertNotFound();
    $this->delete(route('appointments.photos.destroy', [$this->appointmentB, $photoB]))->assertNotFound();

    expect(AppointmentPhoto::withoutGlobalScopes()->where('appointment_id', $this->appointmentB->id)->count())->toBe(1);
});

it('the composite FK still rejects a cross-organization appointment_id on appointment_photos even if application-level validation is bypassed', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);

    expect(fn () => AppointmentPhoto::create([
        'appointment_id' => $this->appointmentB->id, // appartient à l'organisation B
        'disk' => 'local',
        'path' => 'appointments/fraud/photo.jpg',
        'original_filename' => 'photo.jpg',
        'mime_type' => 'image/jpeg',
        'size_bytes' => 1000,
    ]))->toThrow(QueryException::class);
});
