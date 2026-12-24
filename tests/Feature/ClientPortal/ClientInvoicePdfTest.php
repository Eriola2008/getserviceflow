<?php

use App\Enums\OrganizationRole;
use App\Models\Customer;
use App\Models\Invoice;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Support\TenantContext;

function makeOwnerAndCustomerForInvoicePdf(): array
{
    $organization = Organization::factory()->create();
    $owner = User::factory()->create(['email_verified_at' => now()]);

    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
        'role' => OrganizationRole::Owner,
    ]);

    $customer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'password' => 'a-strong-password',
    ]);

    return [$organization, $owner, $customer];
}

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('lets a customer download the PDF of their own issued invoice', function () {
    [$organization, $owner, $customer] = makeOwnerAndCustomerForInvoicePdf();
    app(TenantContext::class)->setOrganization($organization->id);

    $this->actingAs($owner)->post(route('invoices.store'), [
        'customer_id' => $customer->id,
        'due_date' => now()->addDays(14)->toDateString(),
        'currency' => 'USD',
        'items' => [
            ['description' => 'Deep cleaning', 'quantity' => 1, 'unit_price' => 80, 'tax_rate' => 0],
        ],
    ]);
    $invoice = Invoice::where('customer_id', $customer->id)->first();
    $this->actingAs($owner)->post(route('invoices.issue', $invoice));

    $response = $this->actingAs($customer, 'customer')->get(route('client.invoices.pdf', $invoice));

    $response->assertOk();
    expect($response->headers->get('Content-Type'))->toContain('application/pdf');
});

it('never lets a customer download another customer invoice PDF, even in the same organization', function () {
    [$organization, $owner, $customer] = makeOwnerAndCustomerForInvoicePdf();
    $otherCustomer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'password' => 'another-strong-password',
    ]);
    app(TenantContext::class)->setOrganization($organization->id);

    $this->actingAs($owner)->post(route('invoices.store'), [
        'customer_id' => $customer->id,
        'due_date' => now()->addDays(14)->toDateString(),
        'currency' => 'USD',
        'items' => [
            ['description' => 'Deep cleaning', 'quantity' => 1, 'unit_price' => 80, 'tax_rate' => 0],
        ],
    ]);
    $invoice = Invoice::where('customer_id', $customer->id)->first();
    $this->actingAs($owner)->post(route('invoices.issue', $invoice));

    $this->actingAs($otherCustomer, 'customer')
        ->get(route('client.invoices.pdf', $invoice))
        ->assertNotFound();
});

it('never lets a customer download a draft invoice PDF', function () {
    [$organization, $owner, $customer] = makeOwnerAndCustomerForInvoicePdf();
    app(TenantContext::class)->setOrganization($organization->id);

    $this->actingAs($owner)->post(route('invoices.store'), [
        'customer_id' => $customer->id,
        'due_date' => now()->addDays(14)->toDateString(),
        'currency' => 'USD',
        'items' => [
            ['description' => 'Deep cleaning', 'quantity' => 1, 'unit_price' => 80, 'tax_rate' => 0],
        ],
    ]);
    $invoice = Invoice::where('customer_id', $customer->id)->first();

    $this->actingAs($customer, 'customer')
        ->get(route('client.invoices.pdf', $invoice))
        ->assertNotFound();
});
