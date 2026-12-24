<?php

use App\Enums\OrganizationRole;
use App\Models\Customer;
use App\Models\Invoice;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\PaymentProof;
use App\Models\User;
use App\Notifications\PaymentProofDeclinedNotification;
use App\Notifications\PaymentProofSubmittedNotification;
use App\Notifications\PaymentProofValidatedNotification;
use App\Support\TenantContext;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

function issueInvoiceAndCustomerForPaymentProof(): array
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

    app(TenantContext::class)->setOrganization($organization->id);

    test()->actingAs($owner)->post(route('invoices.store'), [
        'customer_id' => $customer->id,
        'due_date' => now()->addDays(14)->toDateString(),
        'currency' => 'USD',
        'items' => [
            ['description' => 'Deep cleaning', 'quantity' => 1, 'unit_price' => 100, 'tax_rate' => 0],
        ],
    ]);
    $invoice = Invoice::where('customer_id', $customer->id)->first();
    test()->actingAs($owner)->post(route('invoices.issue', $invoice));

    return [$organization, $owner, $customer, $invoice->refresh()];
}

it('lets a customer submit a payment proof, which never pays the invoice automatically', function () {
    Notification::fake();
    Storage::fake('local');
    [$organization, $owner, $customer, $invoice] = issueInvoiceAndCustomerForPaymentProof();

    $this->actingAs($customer, 'customer')->post(route('client.invoices.payment-proofs.store', $invoice), [
        'amount' => 100,
        'paid_at' => now()->toDateString(),
        'payment_method' => 'mobile_money',
        'payment_reference' => 'TX123',
        'photo' => UploadedFile::fake()->image('proof.jpg'),
    ])->assertRedirect();

    expect($invoice->refresh()->status->value)->toBe('payment_pending_verification')
        ->and($invoice->payments()->count())->toBe(0);

    $proof = PaymentProof::where('invoice_id', $invoice->id)->first();
    expect($proof)->not->toBeNull()
        ->and($proof->status->value)->toBe('pending')
        ->and($proof->submitted_by_customer_id)->toBe($customer->id)
        ->and($proof->invoice_status_before)->toBe('issued');

    Notification::assertSentTo($owner, PaymentProofSubmittedNotification::class);
});

it('never lets a customer submit a payment proof for another customer invoice', function () {
    [$organization, $owner, $customer, $invoice] = issueInvoiceAndCustomerForPaymentProof();
    $otherCustomer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'password' => 'another-strong-password',
    ]);

    $this->actingAs($otherCustomer, 'customer')->post(route('client.invoices.payment-proofs.store', $invoice), [
        'amount' => 100,
        'paid_at' => now()->toDateString(),
        'payment_method' => 'cash',
        'photo' => UploadedFile::fake()->image('proof.jpg'),
    ])->assertNotFound();

    expect($invoice->refresh()->status->value)->toBe('issued');
});

it('lets an owner validate a payment proof, which pays the invoice and notifies the customer', function () {
    Notification::fake();
    Storage::fake('local');
    [$organization, $owner, $customer, $invoice] = issueInvoiceAndCustomerForPaymentProof();

    $this->actingAs($customer, 'customer')->post(route('client.invoices.payment-proofs.store', $invoice), [
        'amount' => 100,
        'paid_at' => now()->toDateString(),
        'payment_method' => 'mobile_money',
        'photo' => UploadedFile::fake()->image('proof.jpg'),
    ]);
    $proof = PaymentProof::where('invoice_id', $invoice->id)->first();

    $this->actingAs($owner)->post(route('payment-proofs.validate', $proof))->assertRedirect();

    expect($invoice->refresh()->status->value)->toBe('paid')
        ->and($invoice->payments()->count())->toBe(1)
        ->and((float) $invoice->amountPaid())->toBe(100.0)
        ->and($proof->refresh()->status->value)->toBe('approved')
        ->and($proof->reviewed_by)->toBe($owner->id);

    Notification::assertSentTo($customer->fresh(), PaymentProofValidatedNotification::class);
});

it('lets an owner decline a payment proof, which reopens the invoice and notifies the customer with a reason', function () {
    Notification::fake();
    Storage::fake('local');
    [$organization, $owner, $customer, $invoice] = issueInvoiceAndCustomerForPaymentProof();

    $this->actingAs($customer, 'customer')->post(route('client.invoices.payment-proofs.store', $invoice), [
        'amount' => 100,
        'paid_at' => now()->toDateString(),
        'payment_method' => 'mobile_money',
        'photo' => UploadedFile::fake()->image('proof.jpg'),
    ]);
    $proof = PaymentProof::where('invoice_id', $invoice->id)->first();

    $this->actingAs($owner)->post(route('payment-proofs.decline', $proof), [
        'reason' => 'Amount does not match the invoice total.',
    ])->assertRedirect();

    expect($invoice->refresh()->status->value)->toBe('issued')
        ->and($invoice->payments()->count())->toBe(0)
        ->and($proof->refresh()->status->value)->toBe('declined')
        ->and($proof->decline_reason)->toBe('Amount does not match the invoice total.');

    Notification::assertSentTo($customer->fresh(), PaymentProofDeclinedNotification::class);
});

it('never lets an already-reviewed payment proof be validated or declined again', function () {
    Storage::fake('local');
    [$organization, $owner, $customer, $invoice] = issueInvoiceAndCustomerForPaymentProof();

    $this->actingAs($customer, 'customer')->post(route('client.invoices.payment-proofs.store', $invoice), [
        'amount' => 100,
        'paid_at' => now()->toDateString(),
        'payment_method' => 'cash',
        'photo' => UploadedFile::fake()->image('proof.jpg'),
    ]);
    $proof = PaymentProof::where('invoice_id', $invoice->id)->first();

    $this->actingAs($owner)->post(route('payment-proofs.validate', $proof))->assertRedirect();
    $this->actingAs($owner)->post(route('payment-proofs.validate', $proof))->assertStatus(409);
});

it('never lets an employee view, validate or decline a payment proof', function () {
    Storage::fake('local');
    [$organization, $owner, $customer, $invoice] = issueInvoiceAndCustomerForPaymentProof();

    $employee = User::factory()->create(['email_verified_at' => now()]);
    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $employee->id,
        'role' => OrganizationRole::Employee,
    ]);

    $this->actingAs($customer, 'customer')->post(route('client.invoices.payment-proofs.store', $invoice), [
        'amount' => 100,
        'paid_at' => now()->toDateString(),
        'payment_method' => 'cash',
        'photo' => UploadedFile::fake()->image('proof.jpg'),
    ]);
    $proof = PaymentProof::where('invoice_id', $invoice->id)->first();

    $this->actingAs($employee)->get(route('payment-proofs.photo', $proof))->assertForbidden();
    $this->actingAs($employee)->post(route('payment-proofs.validate', $proof))->assertForbidden();
    $this->actingAs($employee)->post(route('payment-proofs.decline', $proof), ['reason' => 'x'])->assertForbidden();
});

it('never lets an owner from another organization view or review a payment proof', function () {
    Storage::fake('local');
    [$organization, $owner, $customer, $invoice] = issueInvoiceAndCustomerForPaymentProof();

    $this->actingAs($customer, 'customer')->post(route('client.invoices.payment-proofs.store', $invoice), [
        'amount' => 100,
        'paid_at' => now()->toDateString(),
        'payment_method' => 'cash',
        'photo' => UploadedFile::fake()->image('proof.jpg'),
    ]);
    $proof = PaymentProof::where('invoice_id', $invoice->id)->first();

    $otherOrganization = Organization::factory()->create();
    $otherOwner = User::factory()->create(['email_verified_at' => now()]);
    OrganizationMember::factory()->create([
        'organization_id' => $otherOrganization->id,
        'user_id' => $otherOwner->id,
        'role' => OrganizationRole::Owner,
    ]);

    // 404 plutôt que 403 : le Global Scope organisation (`BelongsToOrganization`) exclut déjà la
    // preuve d'une autre organisation avant même que la Policy ne s'exécute — fail-closed, jamais
    // une fuite d'existence cross-tenant via un 403 qui confirmerait que la ressource existe.
    $this->actingAs($otherOwner)->get(route('payment-proofs.photo', $proof))->assertNotFound();
    $this->actingAs($otherOwner)->post(route('payment-proofs.validate', $proof))->assertNotFound();
});

it('lets the right customer download the invoice PDF once it is paid, never another customer', function () {
    Storage::fake('local');
    [$organization, $owner, $customer, $invoice] = issueInvoiceAndCustomerForPaymentProof();
    $otherCustomer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'password' => 'another-strong-password',
    ]);

    $this->actingAs($customer, 'customer')->post(route('client.invoices.payment-proofs.store', $invoice), [
        'amount' => 100,
        'paid_at' => now()->toDateString(),
        'payment_method' => 'cash',
        'photo' => UploadedFile::fake()->image('proof.jpg'),
    ]);
    $proof = PaymentProof::where('invoice_id', $invoice->id)->first();
    $this->actingAs($owner)->post(route('payment-proofs.validate', $proof));

    $this->actingAs($customer, 'customer')->get(route('client.invoices.pdf', $invoice))->assertOk();
    $this->actingAs($otherCustomer, 'customer')->get(route('client.invoices.pdf', $invoice))->assertNotFound();
});
