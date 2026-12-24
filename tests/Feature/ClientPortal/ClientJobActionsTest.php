<?php

use App\Enums\OrganizationRole;
use App\Models\Appointment;
use App\Models\AppointmentMessage;
use App\Models\Customer;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Notifications\JobCancellationRequestedNotification;
use App\Notifications\JobConfirmedByCustomerNotification;
use App\Notifications\JobMessageReceivedNotification;
use App\Notifications\JobRescheduleRequestedNotification;
use App\Support\TenantContext;
use Illuminate\Support\Facades\Notification;

function makeOrgWithOwnerAndCustomer(): array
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

it('lets a customer confirm their own scheduled job and notifies the owner', function () {
    Notification::fake();
    [$organization, $owner, $customer] = makeOrgWithOwnerAndCustomer();

    $appointment = Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'status' => 'scheduled',
    ]);

    $this->actingAs($customer, 'customer')
        ->post(route('client.appointments.confirm', $appointment))
        ->assertRedirect();

    expect($appointment->fresh()->status->value)->toBe('confirmed');

    Notification::assertSentTo($owner, JobConfirmedByCustomerNotification::class);
});

it('never lets a customer confirm another customer appointment, even in the same organization', function () {
    [$organization, , $customer] = makeOrgWithOwnerAndCustomer();
    $otherCustomer = Customer::factory()->create(['organization_id' => $organization->id]);

    $appointment = Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $otherCustomer->id,
        'status' => 'scheduled',
    ]);

    $this->actingAs($customer, 'customer')
        ->post(route('client.appointments.confirm', $appointment))
        ->assertNotFound();

    expect($appointment->fresh()->status->value)->toBe('scheduled');
});

it('notifies the owner when a customer requests a reschedule, without changing the job', function () {
    Notification::fake();
    [$organization, $owner, $customer] = makeOrgWithOwnerAndCustomer();

    $appointment = Appointment::factory()->confirmed()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
    ]);

    $this->actingAs($customer, 'customer')
        ->post(route('client.appointments.request-reschedule', $appointment), ['reason' => 'Need a later time'])
        ->assertRedirect();

    Notification::assertSentTo($owner, JobRescheduleRequestedNotification::class);
    expect($appointment->fresh()->status->value)->toBe('confirmed');
});

it('notifies the owner when a customer requests a cancellation, without changing the job', function () {
    Notification::fake();
    [$organization, $owner, $customer] = makeOrgWithOwnerAndCustomer();

    $appointment = Appointment::factory()->confirmed()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
    ]);

    $this->actingAs($customer, 'customer')
        ->post(route('client.appointments.request-cancellation', $appointment), ['reason' => 'No longer needed'])
        ->assertRedirect();

    Notification::assertSentTo($owner, JobCancellationRequestedNotification::class);
    expect($appointment->fresh()->status->value)->toBe('confirmed');
});

it('lets a customer message the team about their job and notifies the owner', function () {
    Notification::fake();
    [$organization, $owner, $customer] = makeOrgWithOwnerAndCustomer();

    $appointment = Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
    ]);

    $this->actingAs($customer, 'customer')
        ->post(route('client.appointments.messages.store', $appointment), ['body' => 'What time will you arrive?'])
        ->assertRedirect();

    expect(AppointmentMessage::where('appointment_id', $appointment->id)->where('author_type', 'customer')->exists())->toBeTrue();

    Notification::assertSentTo($owner, JobMessageReceivedNotification::class);
});

it('never lets a customer message about another customer job', function () {
    [$organization, , $customer] = makeOrgWithOwnerAndCustomer();
    $otherCustomer = Customer::factory()->create(['organization_id' => $organization->id]);

    $appointment = Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $otherCustomer->id,
    ]);

    $this->actingAs($customer, 'customer')
        ->post(route('client.appointments.messages.store', $appointment), ['body' => 'Hello'])
        ->assertNotFound();

    expect(AppointmentMessage::where('appointment_id', $appointment->id)->exists())->toBeFalse();
});

it('never lets a customer view the job detail page of another customer', function () {
    [$organization, , $customer] = makeOrgWithOwnerAndCustomer();
    $otherCustomer = Customer::factory()->create(['organization_id' => $organization->id]);

    $appointment = Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $otherCustomer->id,
    ]);

    $this->actingAs($customer, 'customer')
        ->get(route('client.appointments.show', $appointment))
        ->assertNotFound();
});
