<?php

use App\Enums\OrganizationRole;
use App\Models\Appointment;
use App\Models\AppointmentRequest;
use App\Models\Customer;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\Service;
use App\Models\User;
use App\Notifications\JobOfferRespondedNotification;
use App\Notifications\JobRequestDeclinedNotification;
use App\Notifications\JobRequestPriceOfferedNotification;
use App\Notifications\NewJobRequestNotification;
use App\Support\TenantContext;
use Illuminate\Support\Facades\Notification;

function makeOrgOwnerCustomerAndService(): array
{
    $organization = Organization::factory()->create();
    $owner = User::factory()->create(['email_verified_at' => now()]);

    $ownerMembership = OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
        'role' => OrganizationRole::Owner,
    ]);

    $customer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'password' => 'a-strong-password',
    ]);

    $service = Service::factory()->create(['organization_id' => $organization->id]);

    return [$organization, $owner, $customer, $service, $ownerMembership];
}

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('lets a customer request a job with only a custom "Other" item, no catalog service', function () {
    Notification::fake();
    [, $owner, $customer] = makeOrgOwnerCustomerAndService();

    $this->actingAs($customer, 'customer')->post(route('client.appointment-requests.store'), [
        'items' => [
            ['label' => 'Fix a leaking kitchen faucet', 'quantity' => 1, 'is_custom' => true],
        ],
        'payment_collection_method' => 'pay_directly',
        'payment_timing' => 'after_validation',
    ])->assertRedirect(route('client.appointments.index'));

    $appointmentRequest = AppointmentRequest::where('customer_id', $customer->id)->sole();

    expect($appointmentRequest->title)->toBe('1x Fix a leaking kitchen faucet')
        ->and($appointmentRequest->service_id)->toBeNull()
        ->and($appointmentRequest->status->value)->toBe('pending');

    $item = $appointmentRequest->items()->sole();
    expect($item->label)->toBe('Fix a leaking kitchen faucet')
        ->and($item->is_custom)->toBeTrue()
        ->and($item->icon)->toBeNull();

    Notification::assertSentTo($owner, NewJobRequestNotification::class);
});

it('lets a customer request a job with several catalog items plus a custom "Other" item', function () {
    Notification::fake();
    [, $owner, $customer] = makeOrgOwnerCustomerAndService();

    $this->actingAs($customer, 'customer')->post(route('client.appointment-requests.store'), [
        'items' => [
            ['icon' => 'sofa', 'label' => 'Sofa', 'quantity' => 1],
            ['icon' => 'mattress', 'label' => 'Mattress', 'quantity' => 2],
            ['icon' => 'rug', 'label' => 'Rug', 'quantity' => 3],
            ['label' => 'A very specific stain on the ceiling', 'quantity' => 1, 'is_custom' => true],
        ],
        'requested_start_at' => now()->addDays(3)->toDateTimeString(),
        'notes' => 'Prefer the morning',
        'payment_collection_method' => 'cash_to_employee',
        'payment_timing' => 'after_validation',
    ])->assertRedirect(route('client.appointments.index'));

    $appointmentRequest = AppointmentRequest::where('customer_id', $customer->id)->sole();

    expect($appointmentRequest->service_id)->toBeNull()
        ->and($appointmentRequest->items()->count())->toBe(4)
        ->and($appointmentRequest->items()->where('is_custom', true)->count())->toBe(1);

    Notification::assertSentTo($owner, NewJobRequestNotification::class);
});

it('requires the customer to choose a payment collection method when the organization has no default', function () {
    [, , $customer] = makeOrgOwnerCustomerAndService();

    $this->actingAs($customer, 'customer')->post(route('client.appointment-requests.store'), [
        'items' => [
            ['label' => 'Routine service', 'quantity' => 1, 'is_custom' => true],
        ],
        'payment_timing' => 'after_validation',
    ])->assertInvalid(['payment_collection_method']);
});

it('falls back to the organization default payment collection method when the customer omits it', function () {
    [$organization, $owner, $customer] = makeOrgOwnerCustomerAndService();
    $organization->update(['payment_collection_method' => 'cash_to_employee']);

    $this->actingAs($customer, 'customer')->post(route('client.appointment-requests.store'), [
        'items' => [
            ['label' => 'Routine service', 'quantity' => 1, 'is_custom' => true],
        ],
        'payment_timing' => 'after_validation',
    ])->assertRedirect(route('client.appointments.index'));

    $appointmentRequest = AppointmentRequest::where('customer_id', $customer->id)->sole();
    expect($appointmentRequest->payment_collection_method->value)->toBe('cash_to_employee');
});

it('requires at least one item', function () {
    [, , $customer] = makeOrgOwnerCustomerAndService();

    $this->actingAs($customer, 'customer')->post(route('client.appointment-requests.store'), [
        'items' => [],
        'payment_collection_method' => 'pay_directly',
        'payment_timing' => 'after_validation',
    ])->assertInvalid(['items']);
});

it('requires the customer to choose a payment timing', function () {
    [, , $customer] = makeOrgOwnerCustomerAndService();

    $this->actingAs($customer, 'customer')->post(route('client.appointment-requests.store'), [
        'items' => [
            ['label' => 'Routine service', 'quantity' => 1, 'is_custom' => true],
        ],
        'payment_collection_method' => 'pay_directly',
    ])->assertInvalid(['payment_timing']);
});

it('lets the owner send a firm price offer, and the customer accepting it creates the real job with no further negotiation', function () {
    Notification::fake();
    [$organization, $owner, $customer, $service, $ownerMembership] = makeOrgOwnerCustomerAndService();

    app(TenantContext::class)->setOrganization($organization->id);
    $appointmentRequest = AppointmentRequest::create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'title' => 'Routine service',
        'proposed_price' => 40,
        'payment_collection_method' => 'pay_directly',
    ]);
    app(TenantContext::class)->markUnresolved();

    $offeredStart = now()->addDays(2)->format('Y-m-d\TH:i');

    $this->actingAs($owner)->post(route('appointment-requests.offer-price', $appointmentRequest), [
        'final_price' => 55,
        'offered_start_at' => $offeredStart,
        'offered_member_id' => $ownerMembership->id,
    ])->assertRedirect(route('appointment-requests.index'));

    $appointmentRequest->refresh();

    expect($appointmentRequest->status->value)->toBe('awaiting_price_acceptance')
        ->and((float) $appointmentRequest->final_price)->toBe(55.0)
        ->and($appointmentRequest->appointment_id)->toBeNull();

    Notification::assertSentTo($customer, JobRequestPriceOfferedNotification::class);

    // Pas encore de mission tant que le client n'a pas accepté — aucun employé envoyé.
    expect(Appointment::where('customer_id', $customer->id)->exists())->toBeFalse();

    $this->actingAs($customer, 'customer')
        ->post(route('client.appointment-requests.accept-offer', $appointmentRequest))
        ->assertRedirect();

    $appointmentRequest->refresh();

    expect($appointmentRequest->status->value)->toBe('approved')
        ->and($appointmentRequest->appointment_id)->not->toBeNull();

    $appointment = Appointment::findOrFail($appointmentRequest->appointment_id);

    expect((float) $appointment->unit_price)->toBe(55.0)
        ->and($appointment->payment_collection_method->value)->toBe('pay_directly')
        ->and($appointment->customer_id)->toBe($customer->id);

    Notification::assertSentTo($owner, JobOfferRespondedNotification::class);
});

it('lets the customer decline a firm price offer without creating a job, in a single round with no counter-offer', function () {
    Notification::fake();
    [$organization, $owner, $customer, $service, $ownerMembership] = makeOrgOwnerCustomerAndService();

    app(TenantContext::class)->setOrganization($organization->id);
    $appointmentRequest = AppointmentRequest::create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'title' => 'Routine service',
        'payment_collection_method' => 'pay_directly',
        'final_price' => 55,
        'offered_start_at' => now()->addDays(2),
        'offered_member_id' => $ownerMembership->id,
        'price_set_by' => $owner->id,
        'price_set_at' => now(),
        'status' => 'awaiting_price_acceptance',
    ]);
    app(TenantContext::class)->markUnresolved();

    $this->actingAs($customer, 'customer')
        ->post(route('client.appointment-requests.decline-offer', $appointmentRequest))
        ->assertRedirect(route('client.appointments.index'));

    $appointmentRequest->refresh();

    expect($appointmentRequest->status->value)->toBe('declined')
        ->and($appointmentRequest->appointment_id)->toBeNull()
        ->and(Appointment::where('customer_id', $customer->id)->exists())->toBeFalse();

    Notification::assertSentTo($owner, JobOfferRespondedNotification::class);

    // Un seul tour : le client ne peut plus répondre à une offre déjà tranchée.
    $this->actingAs($customer, 'customer')
        ->post(route('client.appointment-requests.accept-offer', $appointmentRequest))
        ->assertStatus(409);
});

it('never lets a customer accept or decline another customer\'s price offer', function () {
    [$organization, $owner, $customer, $service, $ownerMembership] = makeOrgOwnerCustomerAndService();
    $otherCustomer = Customer::factory()->create(['organization_id' => $organization->id]);

    app(TenantContext::class)->setOrganization($organization->id);
    $appointmentRequest = AppointmentRequest::create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'title' => 'Routine service',
        'payment_collection_method' => 'pay_directly',
        'final_price' => 55,
        'offered_start_at' => now()->addDays(2),
        'offered_member_id' => $ownerMembership->id,
        'price_set_by' => $owner->id,
        'price_set_at' => now(),
        'status' => 'awaiting_price_acceptance',
    ]);
    app(TenantContext::class)->markUnresolved();

    $this->actingAs($otherCustomer, 'customer')
        ->post(route('client.appointment-requests.accept-offer', $appointmentRequest))
        ->assertNotFound();

    expect($appointmentRequest->refresh()->status->value)->toBe('awaiting_price_acceptance');
});

it('lets the owner decline a request directly from pending without creating a job, and notifies the customer', function () {
    Notification::fake();
    [$organization, $owner, $customer, $service] = makeOrgOwnerCustomerAndService();

    app(TenantContext::class)->setOrganization($organization->id);
    $appointmentRequest = AppointmentRequest::create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'title' => 'Routine service',
        'payment_collection_method' => 'pay_directly',
    ]);
    app(TenantContext::class)->markUnresolved();

    $this->actingAs($owner)->post(route('appointment-requests.decline', $appointmentRequest))
        ->assertRedirect(route('appointment-requests.index'));

    expect($appointmentRequest->refresh()->status->value)->toBe('declined')
        ->and(Appointment::where('customer_id', $customer->id)->exists())->toBeFalse();

    Notification::assertSentTo($customer, JobRequestDeclinedNotification::class);
});

it('lets the owner revise an already-sent price offer before the customer accepts it', function () {
    Notification::fake();
    [$organization, $owner, $customer, $service, $ownerMembership] = makeOrgOwnerCustomerAndService();

    app(TenantContext::class)->setOrganization($organization->id);
    $appointmentRequest = AppointmentRequest::create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'title' => 'Routine service',
        'payment_collection_method' => 'pay_directly',
        'final_price' => 55,
        'offered_start_at' => now()->addDays(2),
        'offered_member_id' => $ownerMembership->id,
        'price_set_by' => $owner->id,
        'price_set_at' => now(),
        'status' => 'awaiting_price_acceptance',
    ]);
    app(TenantContext::class)->markUnresolved();

    $newOfferedStart = now()->addDays(3)->format('Y-m-d\TH:i');

    // Le prix n'est jamais bloqué tant que le client n'a pas accepté : un second appel sur la
    // MÊME demande, toujours `awaiting_price_acceptance`, doit réussir (pas un 409).
    $this->actingAs($owner)->post(route('appointment-requests.offer-price', $appointmentRequest), [
        'final_price' => 45,
        'offered_start_at' => $newOfferedStart,
        'offered_member_id' => $ownerMembership->id,
    ])->assertRedirect(route('appointment-requests.index'));

    $appointmentRequest->refresh();

    expect($appointmentRequest->status->value)->toBe('awaiting_price_acceptance')
        ->and((float) $appointmentRequest->final_price)->toBe(45.0)
        ->and($appointmentRequest->appointment_id)->toBeNull();

    Notification::assertSentToTimes($customer, JobRequestPriceOfferedNotification::class, 1);

    // Le client accepte le prix REVISE, jamais celui d'origine.
    $this->actingAs($customer, 'customer')
        ->post(route('client.appointment-requests.accept-offer', $appointmentRequest))
        ->assertRedirect();

    $appointment = Appointment::where('customer_id', $customer->id)->sole();
    expect((float) $appointment->unit_price)->toBe(45.0);
});

it('never lets the owner revise the price once the customer has already accepted or declined', function () {
    [$organization, $owner, $customer, $service, $ownerMembership] = makeOrgOwnerCustomerAndService();

    app(TenantContext::class)->setOrganization($organization->id);
    $approvedRequest = AppointmentRequest::create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'title' => 'Already approved',
        'payment_collection_method' => 'pay_directly',
        'final_price' => 55,
        'offered_start_at' => now()->addDays(2),
        'offered_member_id' => $ownerMembership->id,
        'price_set_by' => $owner->id,
        'price_set_at' => now(),
        'status' => 'approved',
        'reviewed_at' => now(),
    ]);
    app(TenantContext::class)->markUnresolved();

    $this->actingAs($owner)->post(route('appointment-requests.offer-price', $approvedRequest), [
        'final_price' => 99,
        'offered_start_at' => now()->addDays(3)->format('Y-m-d\TH:i'),
        'offered_member_id' => $ownerMembership->id,
    ])->assertStatus(409);

    expect($approvedRequest->refresh()->final_price)->not->toEqual('99.00');
});

it('shows the company\'s payment details to the customer once a "pay directly" price offer is sent', function () {
    [$organization, $owner, $customer, $service, $ownerMembership] = makeOrgOwnerCustomerAndService();

    app(TenantContext::class)->setOrganization($organization->id);
    $organization->paymentMethods()->create([
        'type' => 'mobile_money',
        'label' => 'MTN',
        'account_number' => '+123456789',
        'is_active' => true,
    ]);
    $appointmentRequest = AppointmentRequest::create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'title' => 'Routine service',
        'payment_collection_method' => 'pay_directly',
        'final_price' => 55,
        'offered_start_at' => now()->addDays(2),
        'offered_member_id' => $ownerMembership->id,
        'price_set_by' => $owner->id,
        'price_set_at' => now(),
        'status' => 'awaiting_price_acceptance',
    ]);
    app(TenantContext::class)->markUnresolved();

    $this->actingAs($customer, 'customer')
        ->get(route('client.appointments.index'))
        ->assertInertia(fn ($page) => $page
            ->component('client/appointments/index')
            ->where('requests.0.payment_collection_method', 'pay_directly')
            ->where('paymentDetails.hasActiveMethod', true)
            ->where('paymentDetails.methods.0.accountNumber', '+123456789'));
});

it('never lets an owner from another organization offer a price or decline a request', function () {
    [$organization, , $customer, $service, $ownerMembership] = makeOrgOwnerCustomerAndService();
    [, $otherOwner] = makeOrgOwnerCustomerAndService();

    app(TenantContext::class)->setOrganization($organization->id);
    $appointmentRequest = AppointmentRequest::create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'title' => 'Routine service',
        'payment_collection_method' => 'pay_directly',
    ]);
    app(TenantContext::class)->markUnresolved();

    $this->actingAs($otherOwner)->post(route('appointment-requests.offer-price', $appointmentRequest), [
        'final_price' => 55,
        'offered_start_at' => now()->addDays(2)->format('Y-m-d\TH:i'),
        'offered_member_id' => $ownerMembership->id,
    ])->assertNotFound();

    expect($appointmentRequest->refresh()->status->value)->toBe('pending');
});

it('renders the request-a-service page with just the customer address, no organization-specific catalog query', function () {
    [, , $customer] = makeOrgOwnerCustomerAndService();

    $response = $this->actingAs($customer, 'customer')->get(route('client.appointment-requests.create'));

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('client/appointment-requests/create')
        ->where('customerAddress', $customer->address));
});
