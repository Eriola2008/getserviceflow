<?php

use App\Models\Appointment;
use App\Models\AppointmentPhoto;
use App\Models\AppointmentReport;
use App\Models\Checklist;
use App\Models\Customer;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\Service;
use App\Models\User;
use App\Support\TenantContext;
use Illuminate\Database\QueryException;

function makeOrganizationWithOwnerForReports(string $name): array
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
    [$this->orgA, $this->ownerA, $this->memberA] = makeOrganizationWithOwnerForReports('Reports Org A');
    [$this->orgB, $this->ownerB, $this->memberB] = makeOrganizationWithOwnerForReports('Reports Org B');

    $this->customerA = Customer::factory()->create(['organization_id' => $this->orgA->id]);
    $this->serviceA = Service::factory()->create(['organization_id' => $this->orgA->id]);
    $this->customerB = Customer::factory()->create(['organization_id' => $this->orgB->id]);
    $this->serviceB = Service::factory()->create(['organization_id' => $this->orgB->id]);

    $this->appointmentA = Appointment::factory()->completed()->create([
        'organization_id' => $this->orgA->id,
        'customer_id' => $this->customerA->id,
        'service_id' => $this->serviceA->id,
    ]);
    $this->appointmentB = Appointment::factory()->completed()->create([
        'organization_id' => $this->orgB->id,
        'customer_id' => $this->customerB->id,
        'service_id' => $this->serviceB->id,
    ]);

    app(TenantContext::class)->setOrganization($this->orgA->id);
    $this->reportA = AppointmentReport::create([
        'appointment_id' => $this->appointmentA->id,
        'submitted_by' => $this->ownerA->id,
        'submitted_at' => now(),
    ]);
    app(TenantContext::class)->markUnresolved();

    app(TenantContext::class)->setOrganization($this->orgB->id);
    $this->reportB = AppointmentReport::create([
        'appointment_id' => $this->appointmentB->id,
        'submitted_by' => $this->ownerB->id,
        'submitted_at' => now(),
    ]);
    app(TenantContext::class)->markUnresolved();
});

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('fails closed when no tenant context is resolved: no report is returned', function () {
    app(TenantContext::class)->markUnresolved();

    expect(AppointmentReport::count())->toBe(0);
});

it('returns only the active organization reports when context is resolved', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);

    $reports = AppointmentReport::all();

    expect($reports)->toHaveCount(1)
        ->and($reports->first()->id)->toBe($this->reportA->id);
});

it('cannot find another organization report by direct identifier', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);

    expect(AppointmentReport::find($this->reportB->id))->toBeNull();
});

it('policy denies viewing another organization report even with a correct id', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);

    expect($this->ownerA->can('view', $this->reportB))->toBeFalse();
});

it('denies creating a report for another organization appointment even for an owner', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);

    expect($this->ownerA->can('create', [AppointmentReport::class, $this->appointmentB]))->toBeFalse();
});

it('http requests cannot submit or view the report form for another organization appointment', function () {
    $this->actingAs($this->ownerA);
    session(['current_organization_id' => $this->orgA->id]);

    $this->get(route('appointments.reports.create', $this->appointmentB))->assertNotFound();

    $this->post(route('appointments.reports.store', $this->appointmentB), [
        'checklist_id' => null,
        'checklist_answers' => [],
    ])->assertNotFound();

    expect(AppointmentReport::withoutGlobalScopes()->where('appointment_id', $this->appointmentB->id)->count())->toBe(1);
});

it('the composite FK still rejects a cross-organization appointment_id even if application-level validation is bypassed', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);

    expect(fn () => AppointmentReport::create([
        'appointment_id' => $this->appointmentB->id,
        'submitted_by' => $this->ownerA->id,
        'submitted_at' => now(),
    ]))->toThrow(QueryException::class);
});

it('the composite FK still rejects a cross-organization checklist_id even if application-level validation is bypassed', function () {
    app(TenantContext::class)->setOrganization($this->orgB->id);
    $checklistB = Checklist::factory()->create(['organization_id' => $this->orgB->id]);
    app(TenantContext::class)->markUnresolved();

    app(TenantContext::class)->setOrganization($this->orgA->id);

    expect(fn () => AppointmentReport::create([
        'appointment_id' => $this->appointmentA->id,
        'checklist_id' => $checklistB->id,
        'submitted_by' => $this->ownerA->id,
        'submitted_at' => now(),
    ]))->toThrow(QueryException::class);
});

it('the composite FK still rejects a cross-organization corrects_report_id even if application-level validation is bypassed', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);

    expect(fn () => AppointmentReport::create([
        'appointment_id' => $this->appointmentA->id,
        'corrects_report_id' => $this->reportB->id,
        'submitted_by' => $this->ownerA->id,
        'submitted_at' => now(),
    ]))->toThrow(QueryException::class);
});

it('the composite FK still rejects rattaching a photo to a cross-organization report even if application-level validation is bypassed', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);

    expect(fn () => AppointmentPhoto::create([
        'appointment_id' => $this->appointmentA->id,
        'appointment_report_id' => $this->reportB->id,
        'disk' => 'local',
        'path' => 'appointments/fraud/photo.jpg',
        'original_filename' => 'photo.jpg',
        'mime_type' => 'image/jpeg',
        'size_bytes' => 1000,
    ]))->toThrow(QueryException::class);
});
