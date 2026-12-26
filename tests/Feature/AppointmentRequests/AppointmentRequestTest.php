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

it('lets a customer request a job with a free-text title and no catalog service', function () {
    Notification::fake();
    [, $owner, $customer] = makeOrgOwnerCustomerAndService();

    $this->actingAs($customer, 'customer')->post(route('client.appointment-requests.store'), [
        'title' => 'Fix a leaking kitchen faucet',
        'payment_collection_method' => 'pay_directly',
    ])->assertRedirect(route('client.appointments.index'));

    $appointmentRequest = AppointmentRequest::where('customer_id', $customer->id)->sole();

    expect($appointmentRequest->title)->toBe('Fix a leaking kitchen faucet')
        ->and($appointmentRequest->service_id)->toBeNull()
        ->and($appointmentRequest->status->value)->toBe('pending');

    Notification::assertSentTo($owner, NewJobRequestNotification::class);
});

it('lets a customer request a job for a service visible to all customers', function () {
    Notification::fake();
    [, $owner, $customer, $service] = makeOrgOwnerCustomerAndService();

    $this->actingAs($customer, 'customer')->post(route('client.appointment-requests.store'), [
        'title' => 'Routine service',
        'service_id' => $service->id,
        'requested_start_at' => now()->addDays(3)->toDateTimeString(),
        'notes' => 'Prefer the morning',
        'payment_collection_method' => 'cash_to_employee',
    ])->assertRedirect(route('client.appointments.index'));

    expect(AppointmentRequest::where('customer_id', $customer->id)->where('service_id', $service->id)->exists())->toBeTrue();

    Notification::assertSentTo($owner, NewJobRequestNotification::class);
});

it('blocks a customer from requesting a service targeted at other customers only', function () {
    [$organization, , $customer] = makeOrgOwnerCustomerAndService();
    $otherCustomer = Customer::factory()->create(['organization_id' => $organization->id]);
    $restrictedService = Service::factory()->specificTo($otherCustomer)->create(['organization_id' => $organization->id]);

    $this->actingAs($customer, 'customer')->post(route('client.appointment-requests.store'), [
        'title' => 'Routine service',
        'service_id' => $restrictedService->id,
        'payment_collection_method' => 'pay_directly',
    ])->assertForbidden();

    expect(AppointmentRequest::where('customer_id', $customer->id)->exists())->toBeFalse();
});

it('requires the customer to choose a payment collection method', function () {
    [, , $customer] = makeOrgOwnerCustomerAndService();

    $this->actingAs($customer, 'customer')->post(route('client.appointment-requests.store'), [
        'title' => 'Routine service',
    ])->assertInvalid(['payment_collection_method']);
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
    $organization->update([
        'payment_mobile_money_number' => '+123456789',
        'payment_beneficiary_name' => 'Acme Cleaning Co',
    ]);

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
        ->get(route('client.appointments.index'))
        ->assertInertia(fn ($page) => $page
            ->component('client/appointments/index')
            ->where('requests.0.payment_collection_method', 'pay_directly')
            ->where('paymentDetails.mobile_money_number', '+123456789')
            ->where('paymentDetails.beneficiary_name', 'Acme Cleaning Co'));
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

it('filters the request-a-service service list by the q search term', function () {
    [, , $customer] = makeOrgOwnerCustomerAndService();
    Service::factory()->create(['organization_id' => $customer->organization_id, 'name' => 'House Cleaning']);
    Service::factory()->create(['organization_id' => $customer->organization_id, 'name' => 'Gardening']);

    $response = $this->actingAs($customer, 'customer')->get(route('client.appointment-requests.create', ['q' => 'clean']));

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('client/appointment-requests/create')
        ->has('services', 1)
        ->where('services.0.name', 'House Cleaning')
        ->where('search', 'clean'));
});

it('preselects a service on the request-a-service page from the service query param', function () {
    [, , $customer, $service] = makeOrgOwnerCustomerAndService();

    $response = $this->actingAs($customer, 'customer')->get(route('client.appointment-requests.create', ['service' => $service->id]));

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('client/appointment-requests/create')
        ->where('preselectedServiceId', $service->id));
});
