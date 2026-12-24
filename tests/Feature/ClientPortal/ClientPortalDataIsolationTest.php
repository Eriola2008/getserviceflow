<?php

use App\Models\Appointment;
use App\Models\Contract;
use App\Models\Customer;
use App\Models\Invoice;
use App\Models\Organization;
use App\Support\TenantContext;

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

/**
 * Invariant de sécurité central du portail client (demande du porteur du projet, 2026-12-23) : le
 * Global Scope organisation (`BelongsToOrganization`) ne suffit PAS à isoler un client des AUTRES
 * clients de la MÊME organisation — seul un filtre explicite par `customer_id` le garantit (voir
 * les contrôleurs `App\Http\Controllers\Client\*`, qui passent tous par les relations
 * `$customer->appointments()`/`contracts()`/`invoices()` plutôt que par une requête globale).
 */
it('only shows a customer their own appointments, never another customer of the same organization', function () {
    $organization = Organization::factory()->create();
    $customer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'password' => 'a-strong-password',
    ]);
    $otherCustomer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'password' => 'another-password',
    ]);

    $mine = Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'title' => 'My own appointment',
    ]);
    Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $otherCustomer->id,
        'title' => 'Someone else appointment',
    ]);

    $response = $this->actingAs($customer, 'customer')->get(route('client.appointments.index'));

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('client/appointments/index')
        ->has('appointments', 1)
        ->where('appointments.0.id', $mine->id)
        ->where('appointments.0.title', 'My own appointment'));
});

it('only shows a customer their own contracts, never another customer of the same organization', function () {
    $organization = Organization::factory()->create();
    $customer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'password' => 'a-strong-password',
    ]);
    $otherCustomer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'password' => 'another-password',
    ]);

    $mine = Contract::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'title' => 'My own contract',
    ]);
    Contract::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $otherCustomer->id,
        'title' => 'Someone else contract',
    ]);

    $response = $this->actingAs($customer, 'customer')->get(route('client.contracts.index'));

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('client/contracts/index')
        ->has('contracts', 1)
        ->where('contracts.0.id', $mine->id));
});

it('only shows a customer their own issued invoices, never another customer, and never a draft', function () {
    $organization = Organization::factory()->create();
    $customer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'password' => 'a-strong-password',
    ]);
    $otherCustomer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'password' => 'another-password',
    ]);

    $mine = Invoice::factory()->issued()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
    ]);
    // Jamais vu par le client : encore un brouillon, pas communiqué.
    Invoice::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
    ]);
    Invoice::factory()->issued()->create([
        'organization_id' => $organization->id,
        'customer_id' => $otherCustomer->id,
    ]);

    $response = $this->actingAs($customer, 'customer')->get(route('client.invoices.index'));

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('client/invoices/index')
        ->has('invoices', 1)
        ->where('invoices.0.id', $mine->id));
});

it('scopes dashboard counts to the authenticated customer only', function () {
    $organization = Organization::factory()->create();
    $customer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'password' => 'a-strong-password',
    ]);
    $otherCustomer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'password' => 'another-password',
    ]);

    Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'status' => 'scheduled',
    ]);
    Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $otherCustomer->id,
        'status' => 'scheduled',
    ]);

    $response = $this->actingAs($customer, 'customer')->get(route('client.dashboard'));

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('client/dashboard')
        ->where('upcomingJobsCount', 1));
});

it('only counts the authenticated customer own scheduled appointments as awaiting confirmation', function () {
    $organization = Organization::factory()->create();
    $customer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'password' => 'a-strong-password',
    ]);
    $otherCustomer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'password' => 'another-password',
    ]);

    Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'status' => 'scheduled',
    ]);
    Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $otherCustomer->id,
        'status' => 'scheduled',
    ]);

    $response = $this->actingAs($customer, 'customer')->get(route('client.dashboard'));

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('client/dashboard')
        ->where('awaitingConfirmationCount', 1)
        ->where('nextAppointment.can.confirm', true));
});

it('never shows popular services when the customer already has a next appointment', function () {
    $organization = Organization::factory()->create();
    $customer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'password' => 'a-strong-password',
    ]);

    Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'status' => 'scheduled',
    ]);

    $response = $this->actingAs($customer, 'customer')->get(route('client.dashboard'));

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('client/dashboard')
        ->has('popularServices', 0));
});
