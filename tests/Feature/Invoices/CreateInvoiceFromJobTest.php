<?php

use App\Actions\Invoices\CreateInvoiceFromJob;
use App\Enums\AppointmentRequestStatus;
use App\Enums\InvoiceStatus;
use App\Models\Appointment;
use App\Models\AppointmentRequest;
use App\Models\Customer;
use App\Models\Organization;
use App\Models\Service;
use App\Models\User;
use App\Support\TenantContext;

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('creates a draft invoice from a real appointment, reusing its accepted price', function () {
    $organization = Organization::factory()->create(['currency' => 'EUR']);
    $owner = User::factory()->create();
    app(TenantContext::class)->setOrganization($organization->id);

    $appointment = Appointment::factory()->create([
        'organization_id' => $organization->id,
        'unit_price' => 120,
        'tax_rate' => 20,
        'currency' => 'EUR',
    ]);

    $invoice = app(CreateInvoiceFromJob::class)->handle($owner, $appointment);

    expect($invoice->status)->toBe(InvoiceStatus::Draft)
        ->and($invoice->appointment_id)->toBe($appointment->id)
        ->and($invoice->customer_id)->toBe($appointment->customer_id)
        ->and($invoice->currency)->toBe('EUR')
        ->and((float) $invoice->total_amount)->toBe(144.0)
        ->and($invoice->items)->toHaveCount(1)
        ->and((float) $invoice->items->first()->unit_price)->toBe(120.0);
});

it('creates a draft invoice from a request not yet turned into an appointment, and backfills the request', function () {
    $organization = Organization::factory()->create(['currency' => 'XOF']);
    $owner = User::factory()->create();
    $customer = Customer::factory()->create(['organization_id' => $organization->id]);
    $service = Service::factory()->create(['organization_id' => $organization->id]);
    app(TenantContext::class)->setOrganization($organization->id);

    $request = AppointmentRequest::create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'title' => 'Deep clean',
        'status' => AppointmentRequestStatus::AwaitingPriceAcceptance,
        'final_price' => 75,
    ]);

    $invoice = app(CreateInvoiceFromJob::class)->handle($owner, $request);

    expect($invoice->status)->toBe(InvoiceStatus::Draft)
        ->and($invoice->appointment_id)->toBeNull()
        ->and($invoice->customer_id)->toBe($customer->id)
        ->and($invoice->currency)->toBe('XOF')
        ->and((float) $invoice->total_amount)->toBe(75.0)
        ->and($request->fresh()->invoice_id)->toBe($invoice->id);
});
