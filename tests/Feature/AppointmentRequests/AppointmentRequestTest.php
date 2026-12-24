<?php

use App\Enums\OrganizationRole;
use App\Models\Appointment;
use App\Models\AppointmentRequest;
use App\Models\Customer;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\Service;
use App\Models\User;
use App\Notifications\JobRequestApprovedNotification;
use App\Notifications\JobRequestDeclinedNotification;
use App\Notifications\NewJobRequestNotification;
use App\Support\TenantContext;
use Illuminate\Support\Facades\Notification;

function makeOrgOwnerCustomerAndService(): array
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

    $service = Service::factory()->create(['organization_id' => $organization->id]);

    return [$organization, $owner, $customer, $service];
}

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('lets a customer request a job for a service visible to all customers', function () {
    Notification::fake();
    [, $owner, $customer, $service] = makeOrgOwnerCustomerAndService();

    $this->actingAs($customer, 'customer')->post(route('client.appointment-requests.store'), [
        'service_id' => $service->id,
        'requested_start_at' => now()->addDays(3)->toDateTimeString(),
        'notes' => 'Prefer the morning',
    ])->assertRedirect(route('client.appointments.index'));

    expect(AppointmentRequest::where('customer_id', $customer->id)->where('service_id', $service->id)->exists())->toBeTrue();

    Notification::assertSentTo($owner, NewJobRequestNotification::class);
});

it('blocks a customer from requesting a service targeted at other customers only', function () {
    [$organization, , $customer] = makeOrgOwnerCustomerAndService();
    $otherCustomer = Customer::factory()->create(['organization_id' => $organization->id]);
    $restrictedService = Service::factory()->specificTo($otherCustomer)->create(['organization_id' => $organization->id]);

    $this->actingAs($customer, 'customer')->post(route('client.appointment-requests.store'), [
        'service_id' => $restrictedService->id,
        'requested_start_at' => now()->addDays(3)->toDateTimeString(),
    ])->assertForbidden();

    expect(AppointmentRequest::where('customer_id', $customer->id)->exists())->toBeFalse();
});

it('lets the owner approve a request, creating the real job and notifying the customer', function () {
    Notification::fake();
    [$organization, $owner, $customer, $service] = makeOrgOwnerCustomerAndService();

    app(TenantContext::class)->setOrganization($organization->id);
    $appointmentRequest = AppointmentRequest::create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'requested_start_at' => now()->addDays(2),
        'notes' => null,
    ]);
    app(TenantContext::class)->markUnresolved();

    $this->actingAs($owner)->post(route('appointment-requests.approve', $appointmentRequest))
        ->assertRedirect(route('appointment-requests.index'));

    $appointmentRequest->refresh();

    expect($appointmentRequest->status->value)->toBe('approved')
        ->and($appointmentRequest->appointment_id)->not->toBeNull()
        ->and(Appointment::where('customer_id', $customer->id)->where('service_id', $service->id)->exists())->toBeTrue();

    Notification::assertSentTo($customer, JobRequestApprovedNotification::class);
});

it('lets the owner decline a request without creating a job, and notifies the customer', function () {
    Notification::fake();
    [$organization, $owner, $customer, $service] = makeOrgOwnerCustomerAndService();

    app(TenantContext::class)->setOrganization($organization->id);
    $appointmentRequest = AppointmentRequest::create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'requested_start_at' => now()->addDays(2),
        'notes' => null,
    ]);
    app(TenantContext::class)->markUnresolved();

    $this->actingAs($owner)->post(route('appointment-requests.decline', $appointmentRequest))
        ->assertRedirect(route('appointment-requests.index'));

    expect($appointmentRequest->refresh()->status->value)->toBe('declined')
        ->and(Appointment::where('customer_id', $customer->id)->exists())->toBeFalse();

    Notification::assertSentTo($customer, JobRequestDeclinedNotification::class);
});

it('never lets an owner from another organization approve or decline a request', function () {
    [$organization, , $customer, $service] = makeOrgOwnerCustomerAndService();
    [, $otherOwner] = makeOrgOwnerCustomerAndService();

    app(TenantContext::class)->setOrganization($organization->id);
    $appointmentRequest = AppointmentRequest::create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'requested_start_at' => now()->addDays(2),
        'notes' => null,
    ]);
    app(TenantContext::class)->markUnresolved();

    $this->actingAs($otherOwner)->post(route('appointment-requests.approve', $appointmentRequest))
        ->assertNotFound();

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
