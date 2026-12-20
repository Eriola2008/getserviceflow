<?php

use App\Enums\OrganizationRole;
use App\Models\ActivityLog;
use App\Models\Appointment;
use App\Models\AppointmentPhoto;
use App\Models\AppointmentReport;
use App\Models\Checklist;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Support\TenantContext;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\Routing\Exception\RouteNotFoundException;

/**
 * Phase 8 (autorisation explicite du 2026-12-15, décisions A/B/C/D). Réutilise
 * `makeOwnerWithCustomerAndServiceForAppointments()`/`validAppointmentPayload()`
 * (AppointmentControllerTest.php) et `makeAssignedEmployeeForPhotos()` (AppointmentPhotoTest.php).
 */
beforeEach(function () {
    Storage::fake('local');
});

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

function makeCompletedAppointmentWithChecklist(): array
{
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $appointment = Appointment::factory()->completed()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
    ]);

    app(TenantContext::class)->setOrganization($organization->id);
    $checklist = Checklist::factory()->create(['organization_id' => $organization->id]);
    $items = [
        $checklist->items()->create(['label' => 'Sol nettoyé', 'position' => 0]),
        $checklist->items()->create(['label' => 'Poubelles vidées', 'position' => 1]),
    ];
    app(TenantContext::class)->markUnresolved();

    return [$organization, $owner, $appointment, $checklist, $items];
}

it('rejects a report submission when the appointment is not completed', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $appointment = Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'status' => 'scheduled',
    ]);

    $this->actingAs($owner)->get(route('appointments.reports.create', $appointment))->assertForbidden();

    $this->actingAs($owner)->post(route('appointments.reports.store', $appointment), [
        'checklist_id' => null,
        'notes' => 'Trop tôt',
        'checklist_answers' => [],
    ])->assertForbidden();

    expect(AppointmentReport::where('appointment_id', $appointment->id)->count())->toBe(0);
});

it('allows the owner to submit a report without any checklist (notes and photos only)', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $appointment = Appointment::factory()->completed()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
    ]);

    $response = $this->actingAs($owner)->post(route('appointments.reports.store', $appointment), [
        'checklist_id' => null,
        'notes' => 'Tout est en ordre.',
        'checklist_answers' => [],
    ]);

    $response->assertRedirect(route('appointments.edit', $appointment));

    $report = AppointmentReport::where('appointment_id', $appointment->id)->first();

    expect($report)->not->toBeNull()
        ->and($report->checklist_id)->toBeNull()
        ->and($report->checklist_snapshot)->toBeNull()
        ->and($report->notes)->toBe('Tout est en ordre.')
        ->and($report->submitted_by)->toBe($owner->id)
        ->and(ActivityLog::where('action', 'appointment_report.submitted')->where('subject_id', $appointment->id)->exists())->toBeTrue();
});

it('rejects a submission with non-empty checklist_answers when no checklist is selected', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $appointment = Appointment::factory()->completed()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
    ]);

    $this->actingAs($owner)->post(route('appointments.reports.store', $appointment), [
        'checklist_id' => null,
        'checklist_answers' => [['checklist_item_id' => 1, 'checked' => true]],
    ])->assertSessionHasErrors(['checklist_answers']);
});

it('submits a complete checklist report and stores an immutable snapshot', function () {
    [$organization, $owner, $appointment, $checklist, $items] = makeCompletedAppointmentWithChecklist();

    $response = $this->actingAs($owner)->post(route('appointments.reports.store', $appointment), [
        'checklist_id' => $checklist->id,
        'notes' => null,
        'checklist_answers' => [
            ['checklist_item_id' => $items[0]->id, 'checked' => true, 'comment' => null],
            ['checklist_item_id' => $items[1]->id, 'checked' => false, 'comment' => 'Poubelle oubliée'],
        ],
    ]);

    $response->assertRedirect();

    $report = AppointmentReport::where('appointment_id', $appointment->id)->first();

    expect($report->checklist_id)->toBe($checklist->id)
        ->and($report->checklist_snapshot)->toHaveCount(2)
        ->and(collect($report->checklist_snapshot)->pluck('label')->all())->toBe(['Sol nettoyé', 'Poubelles vidées'])
        ->and(collect($report->checklist_answers)->firstWhere('checklist_item_id', $items[1]->id)['checked'])->toBeFalse();
});

it('rejects a checklist submission missing an answer for one of the items', function () {
    [, $owner, $appointment, $checklist, $items] = makeCompletedAppointmentWithChecklist();

    $this->actingAs($owner)->post(route('appointments.reports.store', $appointment), [
        'checklist_id' => $checklist->id,
        'checklist_answers' => [
            ['checklist_item_id' => $items[0]->id, 'checked' => true, 'comment' => null],
        ],
    ])->assertSessionHasErrors(['checklist_answers']);
});

it('rejects a checklist submission with an extra answer beyond the checklist items', function () {
    [, $owner, $appointment, $checklist, $items] = makeCompletedAppointmentWithChecklist();

    $this->actingAs($owner)->post(route('appointments.reports.store', $appointment), [
        'checklist_id' => $checklist->id,
        'checklist_answers' => [
            ['checklist_item_id' => $items[0]->id, 'checked' => true, 'comment' => null],
            ['checklist_item_id' => $items[1]->id, 'checked' => true, 'comment' => null],
            ['checklist_item_id' => 999999, 'checked' => true, 'comment' => null],
        ],
    ])->assertSessionHasErrors(['checklist_answers']);
});

it('rejects a checklist submission with a duplicate answer for the same item', function () {
    [, $owner, $appointment, $checklist, $items] = makeCompletedAppointmentWithChecklist();

    $this->actingAs($owner)->post(route('appointments.reports.store', $appointment), [
        'checklist_id' => $checklist->id,
        'checklist_answers' => [
            ['checklist_item_id' => $items[0]->id, 'checked' => true, 'comment' => null],
            ['checklist_item_id' => $items[0]->id, 'checked' => false, 'comment' => null],
        ],
    ])->assertSessionHasErrors(['checklist_answers']);
});

it('rejects a checklist submission with a non-boolean checked value', function () {
    [, $owner, $appointment, $checklist, $items] = makeCompletedAppointmentWithChecklist();

    $this->actingAs($owner)->post(route('appointments.reports.store', $appointment), [
        'checklist_id' => $checklist->id,
        'checklist_answers' => [
            ['checklist_item_id' => $items[0]->id, 'checked' => 'yes', 'comment' => null],
            ['checklist_item_id' => $items[1]->id, 'checked' => true, 'comment' => null],
        ],
    ])->assertSessionHasErrors(['checklist_answers']);
});

it('rejects an item belonging to a checklist from another organization', function () {
    [, $owner, $appointment] = makeCompletedAppointmentWithChecklist();
    [$otherOrganization] = makeOwnerWithCustomerAndServiceForAppointments();

    app(TenantContext::class)->setOrganization($otherOrganization->id);
    $foreignChecklist = Checklist::factory()->create(['organization_id' => $otherOrganization->id]);
    $foreignItem = $foreignChecklist->items()->create(['label' => 'Étranger', 'position' => 0]);
    app(TenantContext::class)->markUnresolved();

    $this->actingAs($owner)->post(route('appointments.reports.store', $appointment), [
        'checklist_id' => $foreignChecklist->id,
        'checklist_answers' => [
            ['checklist_item_id' => $foreignItem->id, 'checked' => true, 'comment' => null],
        ],
    ])->assertSessionHasErrors(['checklist_id']);
});

it('allows an assigned employee to submit a report only for their own completed appointment', function () {
    [$organization, , $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $appointment = Appointment::factory()->completed()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
    ]);
    $employee = makeAssignedEmployeeForPhotos($organization->id, $appointment);

    $this->actingAs($employee)->post(route('appointments.reports.store', $appointment), [
        'checklist_id' => null,
        'notes' => 'Fait',
        'checklist_answers' => [],
    ])->assertRedirect();

    expect(AppointmentReport::where('appointment_id', $appointment->id)->where('submitted_by', $employee->id)->exists())->toBeTrue();
});

it('denies an unassigned employee from submitting a report', function () {
    [$organization, , $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();
    $employeeUser = User::factory()->create(['email_verified_at' => now()]);

    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $employeeUser->id,
        'role' => OrganizationRole::Employee,
    ]);

    $appointment = Appointment::factory()->completed()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
    ]);

    $this->actingAs($employeeUser)->post(route('appointments.reports.store', $appointment), [
        'checklist_id' => null,
        'checklist_answers' => [],
    ])->assertForbidden();

    expect(AppointmentReport::where('appointment_id', $appointment->id)->count())->toBe(0);
});

it('is append-only: no update or destroy route exists for appointment reports', function () {
    expect(fn () => route('appointments.reports.update', ['appointment' => 1, 'report' => 1]))
        ->toThrow(RouteNotFoundException::class);
    expect(fn () => route('appointments.reports.destroy', ['appointment' => 1, 'report' => 1]))
        ->toThrow(RouteNotFoundException::class);
});

it('creates a new distinct report when correcting, leaving the original untouched and linking them', function () {
    [, $owner, $appointment, $checklist, $items] = makeCompletedAppointmentWithChecklist();

    $this->actingAs($owner)->post(route('appointments.reports.store', $appointment), [
        'checklist_id' => $checklist->id,
        'notes' => 'Premier rapport',
        'checklist_answers' => [
            ['checklist_item_id' => $items[0]->id, 'checked' => true, 'comment' => null],
            ['checklist_item_id' => $items[1]->id, 'checked' => true, 'comment' => null],
        ],
    ]);
    $original = AppointmentReport::where('appointment_id', $appointment->id)->first();

    $this->actingAs($owner)->post(route('appointments.reports.store', $appointment), [
        'checklist_id' => $checklist->id,
        'notes' => 'Correction : poubelle en réalité non vidée',
        'checklist_answers' => [
            ['checklist_item_id' => $items[0]->id, 'checked' => true, 'comment' => null],
            ['checklist_item_id' => $items[1]->id, 'checked' => false, 'comment' => 'Oubliée'],
        ],
        'corrects_report_id' => $original->id,
    ])->assertRedirect();

    $original->refresh();
    $correction = AppointmentReport::where('corrects_report_id', $original->id)->first();

    expect(AppointmentReport::where('appointment_id', $appointment->id)->count())->toBe(2)
        ->and($original->notes)->toBe('Premier rapport') // jamais modifié
        ->and($correction)->not->toBeNull()
        ->and($correction->notes)->toBe('Correction : poubelle en réalité non vidée')
        ->and($original->corrections()->first()->id)->toBe($correction->id);
});

it('rejects correcting a report that belongs to a different appointment', function () {
    [, $owner, $appointment] = makeCompletedAppointmentWithChecklist();
    [, $otherOwner, $otherAppointment] = makeCompletedAppointmentWithChecklist();

    $this->actingAs($otherOwner)->post(route('appointments.reports.store', $otherAppointment), [
        'checklist_id' => null,
        'checklist_answers' => [],
    ]);
    $otherReport = AppointmentReport::where('appointment_id', $otherAppointment->id)->first();

    $this->actingAs($owner)->post(route('appointments.reports.store', $appointment), [
        'checklist_id' => null,
        'checklist_answers' => [],
        'corrects_report_id' => $otherReport->id,
    ])->assertSessionHasErrors(['corrects_report_id']);
});

it('never rewrites an existing report snapshot when the checklist is modified afterwards', function () {
    [$organization, $owner, $appointment, $checklist, $items] = makeCompletedAppointmentWithChecklist();

    $this->actingAs($owner)->post(route('appointments.reports.store', $appointment), [
        'checklist_id' => $checklist->id,
        'checklist_answers' => [
            ['checklist_item_id' => $items[0]->id, 'checked' => true, 'comment' => null],
            ['checklist_item_id' => $items[1]->id, 'checked' => true, 'comment' => null],
        ],
    ]);
    $report = AppointmentReport::where('appointment_id', $appointment->id)->first();
    $originalSnapshot = $report->checklist_snapshot;

    app(TenantContext::class)->setOrganization($organization->id);
    $checklist->items()->delete();
    $checklist->items()->create(['label' => 'Nouvel élément complètement différent', 'position' => 0]);
    $checklist->update(['is_active' => false]);
    app(TenantContext::class)->markUnresolved();

    expect($report->refresh()->checklist_snapshot)->toBe($originalSnapshot);
});

it('automatically attaches unattached appointment photos to a newly submitted report', function () {
    [, $owner, $appointment] = makeCompletedAppointmentWithChecklist();

    $this->actingAs($owner)->post(route('appointments.photos.store', $appointment), [
        'photos' => [UploadedFile::fake()->image('before.jpg')],
    ]);
    $photo = AppointmentPhoto::where('appointment_id', $appointment->id)->first();
    expect($photo->appointment_report_id)->toBeNull();

    $this->actingAs($owner)->post(route('appointments.reports.store', $appointment), [
        'checklist_id' => null,
        'checklist_answers' => [],
    ]);

    $report = AppointmentReport::where('appointment_id', $appointment->id)->first();

    expect($photo->refresh()->appointment_report_id)->toBe($report->id)
        ->and($report->photos()->count())->toBe(1);
});

it('leaves a photo uploaded after a report submission unattached until the next report', function () {
    [, $owner, $appointment] = makeCompletedAppointmentWithChecklist();

    $this->actingAs($owner)->post(route('appointments.reports.store', $appointment), [
        'checklist_id' => null,
        'checklist_answers' => [],
    ]);
    $firstReport = AppointmentReport::where('appointment_id', $appointment->id)->first();

    $this->actingAs($owner)->post(route('appointments.photos.store', $appointment), [
        'photos' => [UploadedFile::fake()->image('after.jpg')],
    ]);
    $photo = AppointmentPhoto::where('appointment_id', $appointment->id)->first();

    expect($photo->appointment_report_id)->toBeNull()
        ->and($firstReport->photos()->count())->toBe(0);
});
