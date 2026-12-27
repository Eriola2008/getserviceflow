<?php

use App\Enums\AppointmentStatus;
use App\Enums\InvoiceStatus;
use App\Enums\OrganizationRole;
use App\Models\Appointment;
use App\Models\Invoice;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Support\TenantContext;
use Illuminate\Support\Facades\Notification;

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

function makeOwnerAndAwaitingValidationAppointmentForAutoInvoice(): array
{
    $organization = Organization::factory()->create();
    $owner = User::factory()->create();

    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
        'role' => OrganizationRole::Owner,
        'status' => 'active',
    ]);

    app(TenantContext::class)->setOrganization($organization->id);
    $appointment = Appointment::factory()->create([
        'organization_id' => $organization->id,
        'status' => AppointmentStatus::AwaitingValidation,
        'unit_price' => 90,
        'tax_rate' => 0,
    ]);
    app(TenantContext::class)->markUnresolved();

    return [$organization, $owner, $appointment];
}

it('auto-creates and issues an invoice the moment an owner validates a job that has none yet', function () {
    Notification::fake();
    [, $owner, $appointment] = makeOwnerAndAwaitingValidationAppointmentForAutoInvoice();

    $this->actingAs($owner)->post(route('appointments.validate', $appointment))->assertRedirect();

    $appointment->refresh();
    expect($appointment->status)->toBe(AppointmentStatus::Completed);

    $invoice = Invoice::where('appointment_id', $appointment->id)->sole();
    expect($invoice->status)->toBe(InvoiceStatus::Issued)
        ->and($invoice->invoice_number)->not->toBeNull()
        ->and((float) $invoice->total_amount)->toBe(90.0)
        ->and($invoice->customer_id)->toBe($appointment->customer_id);
});

it('never creates a second invoice if one already exists for the appointment when validated', function () {
    [$organization, $owner, $appointment] = makeOwnerAndAwaitingValidationAppointmentForAutoInvoice();

    app(TenantContext::class)->setOrganization($organization->id);
    $existing = Invoice::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $appointment->customer_id,
        'appointment_id' => $appointment->id,
    ]);
    app(TenantContext::class)->markUnresolved();

    $this->actingAs($owner)->post(route('appointments.validate', $appointment))->assertRedirect();

    expect(Invoice::where('appointment_id', $appointment->id)->count())->toBe(1)
        ->and(Invoice::where('appointment_id', $appointment->id)->sole()->id)->toBe($existing->id);
});
