<?php

use App\Enums\AppointmentRequestStatus;
use App\Enums\InvoiceStatus;
use App\Enums\OrganizationRole;
use App\Enums\PaymentProofStatus;
use App\Enums\PaymentTiming;
use App\Enums\SubscriptionPlan;
use App\Models\Appointment;
use App\Models\AppointmentRequest;
use App\Models\Customer;
use App\Models\Invoice;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\PaymentProof;
use App\Models\Service;
use App\Models\Subscription;
use App\Models\User;
use App\Support\TenantContext;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

/**
 * @return array{0: Organization, 1: User, 2: Customer, 3: Service, 4: OrganizationMember}
 */
function makePayBeforeSetup(): array
{
    $organization = Organization::factory()->create();
    $owner = User::factory()->create();

    $ownerMembership = OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
        'role' => OrganizationRole::Owner,
        'status' => 'active',
    ]);

    $customer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'password' => 'a-strong-password',
    ]);

    $service = Service::factory()->create(['organization_id' => $organization->id]);

    app(TenantContext::class)->setOrganization($organization->id);
    $organization->paymentMethods()->create([
        'type' => 'mobile_money',
        'account_number' => '+229 90 00 00 00',
        'is_active' => true,
    ]);
    app(TenantContext::class)->markUnresolved();

    return [$organization, $owner, $customer, $service, $ownerMembership];
}

function makeOfferedPayBeforeRequest(Organization $organization, Customer $customer, Service $service, OrganizationMember $member): AppointmentRequest
{
    app(TenantContext::class)->setOrganization($organization->id);
    $request = AppointmentRequest::create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'title' => 'Deep clean',
        'status' => AppointmentRequestStatus::Pending,
        'payment_timing' => PaymentTiming::BeforeWork,
    ]);
    app(TenantContext::class)->markUnresolved();

    test()->actingAs(User::find($member->user_id))->post(route('appointment-requests.offer-price', $request), [
        'final_price' => 80,
        'offered_start_at' => now()->addDays(2)->format('Y-m-d\TH:i'),
        'offered_member_id' => $member->id,
    ])->assertRedirect();

    return $request->refresh();
}

it('creates the real appointment only once the owner confirms the payment proof, never before', function () {
    Notification::fake();
    Storage::fake('local');
    [$organization, $owner, $customer, $service, $member] = makePayBeforeSetup();
    $request = makeOfferedPayBeforeRequest($organization, $customer, $service, $member);

    $invoice = Invoice::findOrFail($request->invoice_id);
    expect($invoice->status)->toBe(InvoiceStatus::Issued)
        ->and(Appointment::where('customer_id', $customer->id)->exists())->toBeFalse();

    $this->actingAs($customer, 'customer')->post(route('client.invoices.payment-proofs.store', $invoice), [
        'payment_method' => 'mobile_money',
        'photo' => UploadedFile::fake()->image('proof.jpg'),
    ])->assertRedirect();

    expect($invoice->refresh()->status)->toBe(InvoiceStatus::PaymentPendingVerification)
        ->and(Appointment::where('customer_id', $customer->id)->exists())->toBeFalse();

    $proof = PaymentProof::where('invoice_id', $invoice->id)->sole();
    $this->actingAs($owner)->post(route('payment-proofs.validate', $proof))->assertRedirect();

    $request->refresh();
    expect($request->status)->toBe(AppointmentRequestStatus::Approved)
        ->and($request->appointment_id)->not->toBeNull();

    $appointment = Appointment::findOrFail($request->appointment_id);
    expect($appointment->status->value)->toBe('scheduled')
        ->and($appointment->payment_timing)->toBe(PaymentTiming::BeforeWork)
        ->and((float) $appointment->unit_price)->toBe(80.0);

    expect($invoice->refresh()->status)->toBe(InvoiceStatus::Paid)
        ->and($invoice->appointment_id)->toBe($appointment->id);
});

it('lets the customer resubmit a proof after a decline, and only then completes the happy path', function () {
    Notification::fake();
    Storage::fake('local');
    [$organization, $owner, $customer, $service, $member] = makePayBeforeSetup();
    $request = makeOfferedPayBeforeRequest($organization, $customer, $service, $member);
    $invoice = Invoice::findOrFail($request->invoice_id);

    $this->actingAs($customer, 'customer')->post(route('client.invoices.payment-proofs.store', $invoice), [
        'payment_method' => 'mobile_money',
        'photo' => UploadedFile::fake()->image('proof.jpg'),
    ]);
    $firstProof = PaymentProof::where('invoice_id', $invoice->id)->sole();

    $this->actingAs($owner)->post(route('payment-proofs.decline', $firstProof), [
        'reason' => 'Amount does not match',
    ])->assertRedirect();

    expect($invoice->refresh()->status)->toBe(InvoiceStatus::Issued)
        ->and($request->refresh()->status)->toBe(AppointmentRequestStatus::AwaitingPriceAcceptance)
        ->and($request->appointment_id)->toBeNull();

    $this->actingAs($customer, 'customer')->post(route('client.invoices.payment-proofs.store', $invoice), [
        'payment_method' => 'mobile_money',
        'photo' => UploadedFile::fake()->image('proof2.jpg'),
    ])->assertRedirect();

    $secondProof = PaymentProof::where('invoice_id', $invoice->id)->where('status', PaymentProofStatus::Pending)->sole();
    $this->actingAs($owner)->post(route('payment-proofs.validate', $secondProof))->assertRedirect();

    expect($invoice->refresh()->status)->toBe(InvoiceStatus::Paid)
        ->and($request->refresh()->status)->toBe(AppointmentRequestStatus::Approved)
        ->and($request->appointment_id)->not->toBeNull();
});

it('never lets a customer submit a payment proof for another organization request invoice', function () {
    Notification::fake();
    Storage::fake('local');
    [$organization, , $customer, $service, $member] = makePayBeforeSetup();
    $request = makeOfferedPayBeforeRequest($organization, $customer, $service, $member);
    $invoice = Invoice::findOrFail($request->invoice_id);

    $otherCustomer = Customer::factory()->create([
        'organization_id' => Organization::factory()->create()->id,
        'password' => 'another-strong-password',
    ]);

    $this->actingAs($otherCustomer, 'customer')->post(route('client.invoices.payment-proofs.store', $invoice), [
        'payment_method' => 'mobile_money',
        'photo' => UploadedFile::fake()->image('proof.jpg'),
    ])->assertNotFound();
});

it('rolls back cleanly, leaving the invoice unpaid, if the organization is at its appointment limit when validating', function () {
    Notification::fake();
    Storage::fake('local');
    [$organization, $owner, $customer, $service, $member] = makePayBeforeSetup();
    Subscription::factory()->active(SubscriptionPlan::Starter)->create(['organization_id' => $organization->id]);

    app(TenantContext::class)->setOrganization($organization->id);
    Appointment::factory()->count(30)->create(['organization_id' => $organization->id]);
    app(TenantContext::class)->markUnresolved();

    $request = makeOfferedPayBeforeRequest($organization, $customer, $service, $member);
    $invoice = Invoice::findOrFail($request->invoice_id);

    $this->actingAs($customer, 'customer')->post(route('client.invoices.payment-proofs.store', $invoice), [
        'payment_method' => 'mobile_money',
        'photo' => UploadedFile::fake()->image('proof.jpg'),
    ]);
    $proof = PaymentProof::where('invoice_id', $invoice->id)->sole();

    $this->actingAs($owner)->post(route('payment-proofs.validate', $proof))->assertRedirect();

    expect($invoice->refresh()->status)->toBe(InvoiceStatus::PaymentPendingVerification)
        ->and($proof->refresh()->status)->toBe(PaymentProofStatus::Pending)
        ->and($request->refresh()->status)->toBe(AppointmentRequestStatus::AwaitingPriceAcceptance)
        ->and($request->appointment_id)->toBeNull()
        ->and(Invoice::findOrFail($invoice->id)->payments()->count())->toBe(0);
});

it('submits the one-tap defaults correctly: balance due as amount, today as paid_at', function () {
    Notification::fake();
    Storage::fake('local');
    [$organization, , $customer, $service, $member] = makePayBeforeSetup();
    $request = makeOfferedPayBeforeRequest($organization, $customer, $service, $member);
    $invoice = Invoice::findOrFail($request->invoice_id);

    $this->actingAs($customer, 'customer')->post(route('client.invoices.payment-proofs.store', $invoice), [
        'payment_method' => 'mobile_money',
        'photo' => UploadedFile::fake()->image('proof.jpg'),
    ])->assertRedirect();

    $proof = PaymentProof::where('invoice_id', $invoice->id)->sole();
    expect((float) $proof->amount)->toBe((float) $invoice->balanceDue())
        ->and($proof->paid_at->isToday())->toBeTrue()
        ->and($proof->payment_reference)->toBeNull();
});
