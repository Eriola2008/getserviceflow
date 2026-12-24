<?php

use App\Enums\OrganizationRole;
use App\Models\Appointment;
use App\Models\AppointmentMessage;
use App\Models\Customer;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Support\TenantContext;

function makeOrgOwnerAndCustomerForMessages(): array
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

it('lists message threads only for the authenticated customer own appointments', function () {
    [$organization, , $customer] = makeOrgOwnerAndCustomerForMessages();
    $otherCustomer = Customer::factory()->create(['organization_id' => $organization->id]);

    $mine = Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'title' => 'My job',
    ]);
    $theirs = Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $otherCustomer->id,
        'title' => 'Someone else job',
    ]);

    app(TenantContext::class)->setOrganization($organization->id);

    AppointmentMessage::create([
        'organization_id' => $organization->id,
        'appointment_id' => $mine->id,
        'author_type' => 'customer',
        'author_name' => $customer->name,
        'body' => 'Hello from me',
    ]);
    AppointmentMessage::create([
        'organization_id' => $organization->id,
        'appointment_id' => $theirs->id,
        'author_type' => 'customer',
        'author_name' => $otherCustomer->name,
        'body' => 'Hello from someone else',
    ]);

    $response = $this->actingAs($customer, 'customer')->get(route('client.messages.index'));

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('client/messages/index')
        ->has('threads', 1)
        ->where('threads.0.appointment_id', $mine->id)
        ->where('threads.0.last_message.body', 'Hello from me'));
});

it('never lists a thread for an appointment that has no messages', function () {
    [$organization, , $customer] = makeOrgOwnerAndCustomerForMessages();
    Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
    ]);

    $response = $this->actingAs($customer, 'customer')->get(route('client.messages.index'));

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('client/messages/index')
        ->has('threads', 0));
});
