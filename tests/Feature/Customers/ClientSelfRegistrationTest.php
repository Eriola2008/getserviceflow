<?php

use App\Enums\CustomerJoinStatus;
use App\Enums\OrganizationRole;
use App\Models\Customer;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\Service;
use App\Models\User;
use App\Support\TenantContext;

/**
 * Auto-inscription client + choix d'entreprise (demande du porteur du projet, 2026-12-26) : un
 * client crée son propre compte sur `/client`, choisit une organisation dans l'annuaire public,
 * et reste bloqué (`EnsureCustomerJoinAccepted`) tant que l'owner/manager n'a pas accepté.
 */
function makeOwnerWithActiveService(): array
{
    $organization = Organization::factory()->create(['status' => 'active']);
    $owner = User::factory()->create(['email_verified_at' => now()]);

    OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
    ]);

    Service::factory()->create([
        'organization_id' => $organization->id,
        'is_active' => true,
        'visibility' => 'all',
    ]);

    return [$organization, $owner];
}

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('lets a guest create a client account and send a join request to a chosen organization', function () {
    [$organization] = makeOwnerWithActiveService();

    $response = $this->post(route('client.register.store'), [
        'name' => 'Jane Client',
        'email' => 'jane@example.com',
        'password' => 'Strong-Pw1!2345',
        'password_confirmation' => 'Strong-Pw1!2345',
        'organization_id' => $organization->id,
    ]);

    $response->assertRedirect(route('client.dashboard'));

    $customer = Customer::withoutGlobalScopes()->where('email', 'jane@example.com')->firstOrFail();

    expect($customer->organization_id)->toBe($organization->id);
    expect($customer->join_status)->toBe(CustomerJoinStatus::Pending);
    $this->assertAuthenticatedAs($customer, 'customer');
});

it('blocks a second self-registration with the same email in the same organization', function () {
    [$organization] = makeOwnerWithActiveService();

    Customer::factory()->create([
        'organization_id' => $organization->id,
        'email' => 'jane@example.com',
    ]);

    $response = $this->post(route('client.register.store'), [
        'name' => 'Jane Client',
        'email' => 'jane@example.com',
        'password' => 'Strong-Pw1!2345',
        'password_confirmation' => 'Strong-Pw1!2345',
        'organization_id' => $organization->id,
    ]);

    $response->assertSessionHasErrors('email');
    $this->assertGuest('customer');
});

it('blocks a pending customer from every business route until accepted', function () {
    [$organization] = makeOwnerWithActiveService();

    $customer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'join_status' => CustomerJoinStatus::Pending,
        'join_requested_at' => now(),
    ]);

    $response = $this->actingAs($customer, 'customer')->get(route('client.appointments.index'));

    $response->assertRedirect(route('client.dashboard'));
});

it('never blocks a legacy customer created directly by the owner (join_status is null)', function () {
    [$organization] = makeOwnerWithActiveService();

    $customer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'join_status' => null,
    ]);

    $response = $this->actingAs($customer, 'customer')->get(route('client.appointments.index'));

    $response->assertOk();
});

it('lets an owner accept a pending join request, unblocking the customer', function () {
    [$organization, $owner] = makeOwnerWithActiveService();

    $customer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'join_status' => CustomerJoinStatus::Pending,
        'join_requested_at' => now(),
    ]);

    $response = $this->actingAs($owner)->post(route('customers.accept-join-request', $customer->id));

    $response->assertRedirect();
    $customer->refresh();
    expect($customer->join_status)->toBe(CustomerJoinStatus::Accepted);

    $followUp = $this->actingAs($customer, 'customer')->get(route('client.appointments.index'));
    $followUp->assertOk();
});

it('lets an owner decline a pending join request, keeping the customer blocked', function () {
    [$organization, $owner] = makeOwnerWithActiveService();

    $customer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'join_status' => CustomerJoinStatus::Pending,
        'join_requested_at' => now(),
    ]);

    $response = $this->actingAs($owner)->post(route('customers.decline-join-request', $customer->id));

    $response->assertRedirect();
    expect($customer->fresh()->join_status)->toBe(CustomerJoinStatus::Declined);
});

it('never lets an employee accept or decline a join request', function () {
    [$organization] = makeOwnerWithActiveService();

    $employee = User::factory()->create(['email_verified_at' => now()]);
    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $employee->id,
        'role' => OrganizationRole::Employee,
    ]);

    $customer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'join_status' => CustomerJoinStatus::Pending,
        'join_requested_at' => now(),
    ]);

    $response = $this->actingAs($employee)->post(route('customers.accept-join-request', $customer->id));

    $response->assertForbidden();
});
