<?php

use App\Models\Appointment;
use App\Models\Invoice;
use App\Support\TenantContext;

/**
 * Correctif de précision (2026-12-25) : créer une facture depuis une mission terminée/validée
 * pré-remplit client, description et PRIX ACCEPTÉ (`unit_price`) — jamais retapé à la main, mais
 * toujours modifiable avant émission. Réutilise
 * `makeOwnerWithCustomerAndServiceForAppointments()`/`validAppointmentPayload()`
 * (AppointmentControllerTest.php, fonctions Pest globales).
 */
afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('prefills the invoice create page with the customer, description and accepted price of a completed job', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service));
    $appointment = Appointment::where('title', 'Intervention de test')->first();

    app(TenantContext::class)->setOrganization($organization->id);
    $appointment->update(['status' => 'completed', 'unit_price' => 275.50]);
    app(TenantContext::class)->markUnresolved();

    $this->actingAs($owner)->get(route('invoices.create', ['appointment' => $appointment->id]))
        ->assertInertia(fn ($page) => $page
            ->component('invoices/create')
            ->where('prefillFromAppointment.appointment_id', $appointment->id)
            ->where('prefillFromAppointment.customer_id', $customer->id)
            ->where('prefillFromAppointment.item.unit_price', '275.50'));
});

it('creates an invoice linked to the appointment with the accepted price when submitted straight from the prefill', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service));
    $appointment = Appointment::where('title', 'Intervention de test')->first();

    app(TenantContext::class)->setOrganization($organization->id);
    $appointment->update(['status' => 'completed', 'unit_price' => 275.50, 'tax_rate' => 18]);
    app(TenantContext::class)->markUnresolved();

    $this->actingAs($owner)->post(route('invoices.store'), [
        'customer_id' => $customer->id,
        'appointment_id' => $appointment->id,
        'due_date' => now()->addDays(14)->toDateString(),
        'currency' => $appointment->currency,
        'items' => [
            ['description' => $service->name, 'quantity' => 1, 'unit_price' => '275.50', 'tax_rate' => '18'],
        ],
    ])->assertRedirect();

    $invoice = Invoice::where('appointment_id', $appointment->id)->sole();
    expect((float) $invoice->items()->sole()->unit_price)->toBe(275.5)
        ->and($invoice->customer_id)->toBe($customer->id);
});

it('never prefills from an appointment that is not completed, or belongs to another organization', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();
    [, $otherOwner] = makeOwnerWithCustomerAndServiceForAppointments();

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service));
    $appointment = Appointment::where('title', 'Intervention de test')->first();

    $this->actingAs($owner)->get(route('invoices.create', ['appointment' => $appointment->id]))
        ->assertInertia(fn ($page) => $page->where('prefillFromAppointment', null));

    app(TenantContext::class)->setOrganization($organization->id);
    $appointment->update(['status' => 'completed']);
    app(TenantContext::class)->markUnresolved();

    $this->actingAs($otherOwner)->get(route('invoices.create', ['appointment' => $appointment->id]))
        ->assertInertia(fn ($page) => $page->where('prefillFromAppointment', null));
});
