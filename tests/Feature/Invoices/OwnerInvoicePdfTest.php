<?php

use App\Enums\OrganizationRole;
use App\Models\Customer;
use App\Models\Invoice;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Support\PaymentDetailsPresenter;
use App\Support\TenantContext;

/**
 * Refonte des moyens de réception (2026-12-28) : le côté entreprise n'avait jusqu'ici aucune
 * route de téléchargement PDF (gap confirmé pendant la reconnaissance) — même convention que
 * `tests/Feature/ClientPortal/ClientInvoicePdfTest.php` côté client.
 */
function makeOwnerForInvoicePdf(): array
{
    $organization = Organization::factory()->create();
    $owner = User::factory()->create();

    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
        'role' => OrganizationRole::Owner,
    ]);

    return [$organization, $owner];
}

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('lets the owner download the PDF of an issued invoice', function () {
    [$organization, $owner] = makeOwnerForInvoicePdf();
    app(TenantContext::class)->setOrganization($organization->id);
    $customer = Customer::factory()->create(['organization_id' => $organization->id]);
    app(TenantContext::class)->markUnresolved();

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

    $response = $this->actingAs($owner)->get(route('invoices.pdf', $invoice));

    $response->assertOk();
    expect($response->headers->get('Content-Type'))->toContain('application/pdf');
});

it('shows the payment method, reference and paid date on a paid invoice PDF', function () {
    [$organization, $owner] = makeOwnerForInvoicePdf();
    app(TenantContext::class)->setOrganization($organization->id);
    $customer = Customer::factory()->create(['organization_id' => $organization->id]);
    $organization->paymentMethods()->create([
        'type' => 'mobile_money',
        'label' => 'MTN',
        'account_number' => '+229 90 00 00 00',
        'is_active' => true,
    ]);
    app(TenantContext::class)->markUnresolved();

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
    $this->actingAs($owner)->post(route('invoices.payments.store', $invoice), [
        'amount' => 80,
        'payment_method' => 'mobile_money',
        'paid_at' => now()->toDateString(),
        'payment_reference' => 'REF-42',
    ]);

    $invoice->refresh()->load(['items', 'customer', 'payments']);

    $html = view('pdf.invoice', [
        'invoice' => $invoice,
        'organization' => $organization,
        'payment' => $invoice->payments->sortByDesc('paid_at')->first(),
        'paymentDetails' => PaymentDetailsPresenter::present($organization),
    ])->render();

    expect($html)->toContain('Payment received')
        ->toContain('Mobile Money')
        ->toContain('REF-42')
        ->not->toContain('How to pay');

    $this->actingAs($owner)->get(route('invoices.pdf', $invoice))->assertOk();
});

it('shows the active payment methods and hides the "how to pay" box values for an unpaid invoice', function () {
    [$organization, $owner] = makeOwnerForInvoicePdf();
    app(TenantContext::class)->setOrganization($organization->id);
    $customer = Customer::factory()->create(['organization_id' => $organization->id]);
    $organization->paymentMethods()->create([
        'type' => 'bank_transfer',
        'account_name' => 'Nettoyage Pro SARL',
        'account_number' => 'BJ00 0000 0000 0000',
        'is_active' => true,
    ]);
    app(TenantContext::class)->markUnresolved();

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
    $invoice->refresh()->load(['items', 'customer', 'payments']);

    $html = view('pdf.invoice', [
        'invoice' => $invoice,
        'organization' => $organization,
        'payment' => null,
        'paymentDetails' => PaymentDetailsPresenter::present($organization),
    ])->render();

    expect($html)->toContain('How to pay')
        ->toContain('BJ00 0000 0000 0000')
        ->toContain('Nettoyage Pro SARL')
        ->not->toContain('Payment received');
});

it('never lets an owner from another organization download the PDF, even with a guessed id', function () {
    [$organization, $owner] = makeOwnerForInvoicePdf();
    app(TenantContext::class)->setOrganization($organization->id);
    $customer = Customer::factory()->create(['organization_id' => $organization->id]);
    app(TenantContext::class)->markUnresolved();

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

    [, $otherOwner] = makeOwnerForInvoicePdf();

    $this->actingAs($otherOwner)->get(route('invoices.pdf', $invoice))->assertNotFound();
});

it('never lets an employee download an invoice PDF', function () {
    [$organization, $owner] = makeOwnerForInvoicePdf();
    $employee = User::factory()->create();
    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $employee->id,
        'role' => OrganizationRole::Employee,
    ]);

    app(TenantContext::class)->setOrganization($organization->id);
    $customer = Customer::factory()->create(['organization_id' => $organization->id]);
    app(TenantContext::class)->markUnresolved();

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

    $this->actingAs($employee)->get(route('invoices.pdf', $invoice))->assertForbidden();
});
