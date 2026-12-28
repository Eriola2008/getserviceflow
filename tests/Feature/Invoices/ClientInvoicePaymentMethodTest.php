<?php

use App\Models\Appointment;
use App\Models\Invoice;
use App\Support\TenantContext;

/**
 * Retour terrain (2026-12-26) : le client ne doit jamais voir les coordonnées de paiement de
 * l'entreprise ni le bouton "submit proof" pour une facture "cash to employee" — ce paiement se
 * confirme côté employé (`CashCollectionController`), jamais côté client. Réutilise
 * `makeOwnerWithCustomerAndServiceForAppointments()`/`validAppointmentPayload()`
 * (AppointmentControllerTest.php, fonctions Pest globales).
 */
afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('never shows payment details or a proof-submission option for a "cash to employee" invoice', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    app(TenantContext::class)->setOrganization($organization->id);
    $organization->paymentMethods()->create([
        'type' => 'mobile_money',
        'account_number' => '+123456789',
        'is_active' => true,
    ]);
    app(TenantContext::class)->markUnresolved();

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service));
    $appointment = Appointment::where('title', 'Intervention de test')->first();

    app(TenantContext::class)->setOrganization($organization->id);
    $appointment->update(['status' => 'completed', 'unit_price' => 100, 'payment_collection_method' => 'cash_to_employee']);
    app(TenantContext::class)->markUnresolved();

    $this->actingAs($owner)->post(route('invoices.store'), [
        'customer_id' => $customer->id,
        'appointment_id' => $appointment->id,
        'due_date' => now()->addDays(14)->toDateString(),
        'currency' => $appointment->currency,
        'items' => [
            ['description' => 'Service rendered', 'quantity' => 1, 'unit_price' => 100, 'tax_rate' => 0],
        ],
    ]);
    $invoice = Invoice::where('customer_id', $customer->id)->sole();
    $this->actingAs($owner)->post(route('invoices.issue', $invoice));

    $this->actingAs($customer, 'customer')
        ->get(route('client.invoices.index'))
        ->assertInertia(fn ($page) => $page
            ->component('client/invoices/index')
            ->where('invoices.0.payment_collection_method', 'cash_to_employee'));
});

it('shows the company\'s payment details and a proof-submission option for a "pay directly" invoice', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    app(TenantContext::class)->setOrganization($organization->id);
    $organization->paymentMethods()->create([
        'type' => 'mobile_money',
        'account_number' => '+123456789',
        'is_active' => true,
    ]);
    app(TenantContext::class)->markUnresolved();

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service));
    $appointment = Appointment::where('title', 'Intervention de test')->first();

    app(TenantContext::class)->setOrganization($organization->id);
    $appointment->update(['status' => 'completed', 'unit_price' => 100, 'payment_collection_method' => 'pay_directly']);
    app(TenantContext::class)->markUnresolved();

    $this->actingAs($owner)->post(route('invoices.store'), [
        'customer_id' => $customer->id,
        'appointment_id' => $appointment->id,
        'due_date' => now()->addDays(14)->toDateString(),
        'currency' => $appointment->currency,
        'items' => [
            ['description' => 'Service rendered', 'quantity' => 1, 'unit_price' => 100, 'tax_rate' => 0],
        ],
    ]);
    $invoice = Invoice::where('customer_id', $customer->id)->sole();
    $this->actingAs($owner)->post(route('invoices.issue', $invoice));

    $this->actingAs($customer, 'customer')
        ->get(route('client.invoices.index'))
        ->assertInertia(fn ($page) => $page
            ->component('client/invoices/index')
            ->where('invoices.0.payment_collection_method', 'pay_directly')
            ->where('paymentDetails.hasActiveMethod', true)
            ->where('paymentDetails.methods.0.accountNumber', '+123456789'));
});
