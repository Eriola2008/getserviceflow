<?php

use App\Enums\InvoiceStatus;
use App\Models\ActivityLog;
use App\Models\Customer;
use App\Models\Invoice;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\Payment;
use App\Models\User;
use App\Support\TenantContext;

/**
 * @return array{0: Organization, 1: User, 2: Invoice}
 */
function makeOwnerWithIssuedInvoiceForPayments(float $totalAmount = 120.0): array
{
    $organization = Organization::factory()->create();
    $owner = User::factory()->create(['email_verified_at' => now()]);

    OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
    ]);

    $customer = Customer::factory()->create(['organization_id' => $organization->id]);

    $invoice = Invoice::factory()->issued()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'total_amount' => $totalAmount,
    ]);

    return [$organization, $owner, $invoice];
}

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

/**
 * @return array<string, mixed>
 */
function validPaymentPayload(float $amount): array
{
    return [
        'amount' => $amount,
        'payment_method' => 'bank_transfer',
        'paid_at' => now()->toDateString(),
        'payment_reference' => 'REF-1',
        'notes' => null,
    ];
}

it('records a partial payment without marking the invoice as paid', function () {
    [, $owner, $invoice] = makeOwnerWithIssuedInvoiceForPayments(120.0);

    $this->actingAs($owner)->post(route('invoices.payments.store', $invoice), validPaymentPayload(50))
        ->assertRedirect();

    $invoice->refresh();

    expect($invoice->status)->toBe(InvoiceStatus::Issued)
        ->and($invoice->amountPaid())->toBe('50.00')
        ->and($invoice->balanceDue())->toBe('70.00')
        ->and($invoice->isPartiallyPaid())->toBeTrue()
        ->and(ActivityLog::where('action', 'payment.recorded')->exists())->toBeTrue();
});

it('automatically transitions the invoice to paid once cumulative payments cover the total, never via a manual action', function () {
    [, $owner, $invoice] = makeOwnerWithIssuedInvoiceForPayments(120.0);

    $this->actingAs($owner)->post(route('invoices.payments.store', $invoice), validPaymentPayload(50));
    $this->actingAs($owner)->post(route('invoices.payments.store', $invoice), validPaymentPayload(70));

    $invoice->refresh();

    expect($invoice->status)->toBe(InvoiceStatus::Paid)
        ->and($invoice->balanceDue())->toBe('0.00')
        ->and(Payment::where('invoice_id', $invoice->id)->count())->toBe(2)
        ->and(ActivityLog::where('action', 'invoice.paid')->where('subject_id', $invoice->id)->exists())->toBeTrue();
});

it('rejects a payment amount exceeding the remaining balance due', function () {
    [, $owner, $invoice] = makeOwnerWithIssuedInvoiceForPayments(120.0);

    $this->actingAs($owner)->post(route('invoices.payments.store', $invoice), validPaymentPayload(50));

    $this->actingAs($owner)->post(route('invoices.payments.store', $invoice), validPaymentPayload(1000))
        ->assertSessionHasErrors(['amount']);

    expect($invoice->refresh()->status)->toBe(InvoiceStatus::Issued)
        ->and(Payment::where('invoice_id', $invoice->id)->count())->toBe(1);
});

it('derives the payment currency from the invoice, never from client input', function () {
    [, $owner, $invoice] = makeOwnerWithIssuedInvoiceForPayments(100.0);
    $invoice->update(['currency' => 'USD']);

    $this->actingAs($owner)->post(route('invoices.payments.store', $invoice), validPaymentPayload(40));

    $payment = Payment::where('invoice_id', $invoice->id)->first();

    expect($payment->currency)->toBe('USD');
});

it('rejects recording a payment on a draft invoice', function () {
    [$organization, $owner] = makeOwnerWithIssuedInvoiceForPayments();
    $draft = Invoice::factory()->create(['organization_id' => $organization->id]);

    $this->actingAs($owner)->post(route('invoices.payments.store', $draft), validPaymentPayload(10))
        ->assertForbidden();

    expect(Payment::count())->toBe(0);
});

it('rejects recording a payment on an already paid invoice', function () {
    [$organization, $owner] = makeOwnerWithIssuedInvoiceForPayments();
    $paid = Invoice::factory()->paid()->create(['organization_id' => $organization->id, 'total_amount' => 50]);

    $this->actingAs($owner)->post(route('invoices.payments.store', $paid), validPaymentPayload(10))
        ->assertForbidden();

    expect(Payment::count())->toBe(0);
});
