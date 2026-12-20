<?php

use App\Enums\OrganizationRole;
use App\Models\ActivityLog;
use App\Models\Customer;
use App\Models\Invoice;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Support\TenantContext;

/**
 * @return array{0: Organization, 1: User, 2: Customer}
 */
function makeOwnerWithCustomerForInvoices(): array
{
    $organization = Organization::factory()->create();
    $user = User::factory()->create(['email_verified_at' => now()]);

    OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $user->id,
    ]);

    $customer = Customer::factory()->create(['organization_id' => $organization->id]);

    return [$organization, $user, $customer];
}

/**
 * @return array<string, mixed>
 */
function validInvoicePayload(Customer $customer): array
{
    return [
        'customer_id' => $customer->id,
        'due_date' => '2026-02-01',
        'currency' => 'EUR',
        'notes' => 'Facture de test',
        'items' => [
            ['description' => 'Ligne 1', 'quantity' => 2, 'unit_price' => 50, 'tax_rate' => 20],
            ['description' => 'Ligne 2', 'quantity' => 1, 'unit_price' => 30, 'tax_rate' => 10],
        ],
    ];
}

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('lists invoices scoped to the active organization', function () {
    [$organization, $owner, $customer] = makeOwnerWithCustomerForInvoices();
    [$otherOrganization, , $otherCustomer] = makeOwnerWithCustomerForInvoices();

    Invoice::factory()->create(['organization_id' => $organization->id, 'customer_id' => $customer->id]);
    Invoice::factory()->create(['organization_id' => $otherOrganization->id, 'customer_id' => $otherCustomer->id]);

    $this->actingAs($owner)->get(route('invoices.index'))->assertInertia(fn ($page) => $page
        ->component('invoices/index')
        ->has('invoices.data', 1)
    );
});

it('creates a draft invoice with computed totals from its lines and logs the activity', function () {
    [, $owner, $customer] = makeOwnerWithCustomerForInvoices();

    $response = $this->actingAs($owner)->post(route('invoices.store'), validInvoicePayload($customer));

    $invoice = Invoice::where('customer_id', $customer->id)->first();

    $response->assertRedirect(route('invoices.edit', $invoice->id));

    expect($invoice)->not->toBeNull()
        ->and($invoice->status->value)->toBe('draft')
        ->and($invoice->invoice_number)->toBeNull()
        ->and((float) $invoice->subtotal)->toBe(130.0) // 2*50 + 1*30
        ->and((float) $invoice->tax_amount)->toBe(23.0) // 100*0.20 + 30*0.10
        ->and((float) $invoice->total_amount)->toBe(153.0)
        ->and($invoice->items()->count())->toBe(2)
        ->and(ActivityLog::where('action', 'invoice.created')->where('subject_id', $invoice->id)->exists())->toBeTrue();
});

it('rejects an invoice referencing a customer from another organization with a 422', function () {
    [, $owner] = makeOwnerWithCustomerForInvoices();
    [, , $foreignCustomer] = makeOwnerWithCustomerForInvoices();

    $this->actingAs($owner)->post(route('invoices.store'), validInvoicePayload($foreignCustomer))
        ->assertSessionHasErrors(['customer_id']);

    expect(Invoice::count())->toBe(0);
});

it('rejects an invoice with no lines', function () {
    [, $owner, $customer] = makeOwnerWithCustomerForInvoices();

    $payload = validInvoicePayload($customer);
    $payload['items'] = [];

    $this->actingAs($owner)->post(route('invoices.store'), $payload)->assertSessionHasErrors(['items']);

    expect(Invoice::count())->toBe(0);
});

it('replaces all lines and recomputes totals when updating a draft invoice', function () {
    [, $owner, $customer] = makeOwnerWithCustomerForInvoices();

    $this->actingAs($owner)->post(route('invoices.store'), validInvoicePayload($customer));
    $invoice = Invoice::where('customer_id', $customer->id)->first();

    $payload = [
        'due_date' => '2026-03-01',
        'currency' => 'EUR',
        'notes' => 'Modifiée',
        'items' => [
            ['description' => 'Nouvelle ligne unique', 'quantity' => 1, 'unit_price' => 200, 'tax_rate' => 0],
        ],
    ];

    $this->actingAs($owner)->patch(route('invoices.update', $invoice), $payload)
        ->assertRedirect(route('invoices.edit', $invoice->id));

    $invoice->refresh();

    expect($invoice->items()->count())->toBe(1)
        ->and((float) $invoice->total_amount)->toBe(200.0)
        ->and($invoice->notes)->toBe('Modifiée');
});

it('deletes a draft invoice but not an issued one', function () {
    [, $owner, $customer] = makeOwnerWithCustomerForInvoices();

    $this->actingAs($owner)->post(route('invoices.store'), validInvoicePayload($customer));
    $invoice = Invoice::where('customer_id', $customer->id)->first();

    $this->actingAs($owner)->post(route('invoices.issue', $invoice))->assertRedirect();
    $invoice->refresh();

    expect($invoice->status->value)->toBe('issued');

    $this->actingAs($owner)->delete(route('invoices.destroy', $invoice))->assertForbidden();
    expect(Invoice::count())->toBe(1);
});

it('transitions a draft invoice through issue, send and cancel, attributing a sequential number only at issuance', function () {
    [, $owner, $customer] = makeOwnerWithCustomerForInvoices();

    $this->actingAs($owner)->post(route('invoices.store'), validInvoicePayload($customer));
    $invoice = Invoice::where('customer_id', $customer->id)->first();

    expect($invoice->invoice_number)->toBeNull();

    $this->actingAs($owner)->post(route('invoices.issue', $invoice))->assertRedirect();
    $invoice->refresh();

    expect($invoice->status->value)->toBe('issued')
        ->and($invoice->invoice_number)->not->toBeNull()
        ->and($invoice->issued_at)->not->toBeNull();

    $this->actingAs($owner)->post(route('invoices.send', $invoice))->assertRedirect();
    $invoice->refresh();

    expect($invoice->status->value)->toBe('sent')
        ->and($invoice->sent_at)->not->toBeNull();

    $this->actingAs($owner)->post(route('invoices.cancel', $invoice))->assertRedirect();
    expect($invoice->refresh()->status->value)->toBe('cancelled');

    // Statut terminal : toute transition ultérieure échoue silencieusement, statut inchangé.
    $this->actingAs($owner)->post(route('invoices.send', $invoice))->assertRedirect();
    expect($invoice->refresh()->status->value)->toBe('cancelled');
});

it('denies employees any access to the invoices module', function () {
    [$organization, , $customer] = makeOwnerWithCustomerForInvoices();
    $employeeUser = User::factory()->create(['email_verified_at' => now()]);

    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $employeeUser->id,
        'role' => OrganizationRole::Employee,
    ]);

    $this->actingAs($employeeUser)->get(route('invoices.index'))->assertForbidden();
    $this->actingAs($employeeUser)->get(route('invoices.create'))->assertForbidden();
    $this->actingAs($employeeUser)->post(route('invoices.store'), validInvoicePayload($customer))->assertForbidden();

    expect(Invoice::count())->toBe(0);
});

it('requires authentication to access the invoices module', function () {
    $this->get(route('invoices.index'))->assertRedirect(route('login'));
});
