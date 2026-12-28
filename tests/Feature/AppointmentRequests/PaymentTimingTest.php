<?php

use App\Enums\AppointmentRequestStatus;
use App\Enums\InvoiceStatus;
use App\Enums\OrganizationRole;
use App\Enums\PaymentTiming;
use App\Models\AppointmentRequest;
use App\Models\Customer;
use App\Models\Invoice;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\Service;
use App\Models\User;
use App\Support\TenantContext;
use Illuminate\Support\Facades\Notification;

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

/**
 * @return array{0: Organization, 1: User, 2: Customer, 3: Service}
 */
function makeOrgOwnerCustomerServiceForPaymentTiming(): array
{
    $organization = Organization::factory()->create();
    $owner = User::factory()->create();

    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
        'role' => OrganizationRole::Owner,
        'status' => 'active',
    ]);

    $customer = Customer::factory()->create(['organization_id' => $organization->id]);
    $service = Service::factory()->create(['organization_id' => $organization->id]);

    // Un moyen de paiement actif par défaut — ces tests couvrent le cycle "payer avant", pas la
    // garde "aucun moyen configuré" (voir le test dédié plus bas, qui crée délibérément une
    // organisation sans aucun moyen).
    app(TenantContext::class)->setOrganization($organization->id);
    $organization->paymentMethods()->create([
        'type' => 'mobile_money',
        'account_number' => '+229 90 00 00 00',
        'is_active' => true,
    ]);
    app(TenantContext::class)->markUnresolved();

    return [$organization, $owner, $customer, $service];
}

function makePendingRequestWithTiming(Organization $organization, Customer $customer, Service $service, PaymentTiming $timing): AppointmentRequest
{
    app(TenantContext::class)->setOrganization($organization->id);
    $request = AppointmentRequest::create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'title' => 'Deep clean',
        'status' => AppointmentRequestStatus::Pending,
        'payment_timing' => $timing,
    ]);
    app(TenantContext::class)->markUnresolved();

    return $request;
}

it('issues a payable invoice immediately when the owner sets a price on a pay-before request', function () {
    Notification::fake();
    [$organization, $owner, $customer, $service] = makeOrgOwnerCustomerServiceForPaymentTiming();
    $request = makePendingRequestWithTiming($organization, $customer, $service, PaymentTiming::BeforeWork);

    $member = OrganizationMember::where('organization_id', $organization->id)->where('user_id', $owner->id)->sole();

    $this->actingAs($owner)->post(route('appointment-requests.offer-price', $request), [
        'final_price' => 60,
        'offered_start_at' => now()->addDays(2)->format('Y-m-d\TH:i'),
        'offered_member_id' => $member->id,
    ])->assertRedirect(route('appointment-requests.index'));

    $request->refresh();
    expect($request->status)->toBe(AppointmentRequestStatus::AwaitingPriceAcceptance)
        ->and($request->invoice_id)->not->toBeNull();

    $invoice = Invoice::findOrFail($request->invoice_id);
    expect($invoice->status)->toBe(InvoiceStatus::Issued)
        ->and($invoice->appointment_id)->toBeNull()
        ->and((float) $invoice->total_amount)->toBe(60.0)
        ->and($invoice->customer_id)->toBe($customer->id);
});

it('refuses to send a pay-before offer when the organization has no active payment method', function () {
    Notification::fake();
    $organization = Organization::factory()->create();
    $owner = User::factory()->create();

    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
        'role' => OrganizationRole::Owner,
        'status' => 'active',
    ]);

    $customer = Customer::factory()->create(['organization_id' => $organization->id]);
    $service = Service::factory()->create(['organization_id' => $organization->id]);
    $request = makePendingRequestWithTiming($organization, $customer, $service, PaymentTiming::BeforeWork);
    $member = OrganizationMember::where('organization_id', $organization->id)->where('user_id', $owner->id)->sole();

    $this->actingAs($owner)->post(route('appointment-requests.offer-price', $request), [
        'final_price' => 60,
        'offered_start_at' => now()->addDays(2)->format('Y-m-d\TH:i'),
        'offered_member_id' => $member->id,
    ])->assertSessionHasErrors(['final_price']);

    $request->refresh();
    expect($request->status)->toBe(AppointmentRequestStatus::Pending)
        ->and($request->invoice_id)->toBeNull();
});

it('does not create any invoice when the owner sets a price on a pay-after request', function () {
    Notification::fake();
    [$organization, $owner, $customer, $service] = makeOrgOwnerCustomerServiceForPaymentTiming();
    $request = makePendingRequestWithTiming($organization, $customer, $service, PaymentTiming::AfterValidation);

    $member = OrganizationMember::where('organization_id', $organization->id)->where('user_id', $owner->id)->sole();

    $this->actingAs($owner)->post(route('appointment-requests.offer-price', $request), [
        'final_price' => 60,
        'offered_start_at' => now()->addDays(2)->format('Y-m-d\TH:i'),
        'offered_member_id' => $member->id,
    ])->assertRedirect(route('appointment-requests.index'));

    $request->refresh();
    expect($request->invoice_id)->toBeNull();
    expect(Invoice::where('customer_id', $customer->id)->count())->toBe(0);
});

it('cancels the previous invoice and issues a fresh one when the owner revises the price on a pay-before request', function () {
    Notification::fake();
    [$organization, $owner, $customer, $service] = makeOrgOwnerCustomerServiceForPaymentTiming();
    $request = makePendingRequestWithTiming($organization, $customer, $service, PaymentTiming::BeforeWork);
    $member = OrganizationMember::where('organization_id', $organization->id)->where('user_id', $owner->id)->sole();

    $this->actingAs($owner)->post(route('appointment-requests.offer-price', $request), [
        'final_price' => 60,
        'offered_start_at' => now()->addDays(2)->format('Y-m-d\TH:i'),
        'offered_member_id' => $member->id,
    ])->assertRedirect();

    $firstInvoiceId = $request->refresh()->invoice_id;

    $this->actingAs($owner)->post(route('appointment-requests.offer-price', $request), [
        'final_price' => 90,
        'offered_start_at' => now()->addDays(3)->format('Y-m-d\TH:i'),
        'offered_member_id' => $member->id,
    ])->assertRedirect();

    $request->refresh();
    expect($request->invoice_id)->not->toBe($firstInvoiceId);

    $firstInvoice = Invoice::withoutGlobalScopes()->findOrFail($firstInvoiceId);
    expect($firstInvoice->status)->toBe(InvoiceStatus::Cancelled);

    $secondInvoice = Invoice::findOrFail($request->invoice_id);
    expect($secondInvoice->status)->toBe(InvoiceStatus::Issued)
        ->and((float) $secondInvoice->total_amount)->toBe(90.0);
});

it('refuses to let the customer accept a pay-before offer with the explicit accept button — paying is the acceptance', function () {
    Notification::fake();
    [$organization, $owner, $customer, $service] = makeOrgOwnerCustomerServiceForPaymentTiming();
    $request = makePendingRequestWithTiming($organization, $customer, $service, PaymentTiming::BeforeWork);
    $member = OrganizationMember::where('organization_id', $organization->id)->where('user_id', $owner->id)->sole();

    $this->actingAs($owner)->post(route('appointment-requests.offer-price', $request), [
        'final_price' => 60,
        'offered_start_at' => now()->addDays(2)->format('Y-m-d\TH:i'),
        'offered_member_id' => $member->id,
    ])->assertRedirect();

    $this->actingAs($customer, 'customer')
        ->post(route('client.appointment-requests.accept-offer', $request))
        ->assertStatus(409);

    expect($request->refresh()->status)->toBe(AppointmentRequestStatus::AwaitingPriceAcceptance);
});

it('cancels the dangling pay-before invoice when the customer declines instead of paying', function () {
    Notification::fake();
    [$organization, $owner, $customer, $service] = makeOrgOwnerCustomerServiceForPaymentTiming();
    $request = makePendingRequestWithTiming($organization, $customer, $service, PaymentTiming::BeforeWork);
    $member = OrganizationMember::where('organization_id', $organization->id)->where('user_id', $owner->id)->sole();

    $this->actingAs($owner)->post(route('appointment-requests.offer-price', $request), [
        'final_price' => 60,
        'offered_start_at' => now()->addDays(2)->format('Y-m-d\TH:i'),
        'offered_member_id' => $member->id,
    ])->assertRedirect();

    $invoiceId = $request->refresh()->invoice_id;
    expect($invoiceId)->not->toBeNull();

    $this->actingAs($customer, 'customer')
        ->post(route('client.appointment-requests.decline-offer', $request))
        ->assertRedirect(route('client.appointments.index'));

    expect($request->refresh()->status)->toBe(AppointmentRequestStatus::Declined)
        ->and(Invoice::findOrFail($invoiceId)->status)->toBe(InvoiceStatus::Cancelled);
});
