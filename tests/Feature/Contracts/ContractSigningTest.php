<?php

use App\Models\Contract;
use App\Models\Customer;
use App\Models\Organization;
use App\Support\TenantContext;

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('lets a customer sign their own active contract', function () {
    $organization = Organization::factory()->create();
    $customer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'password' => 'a-strong-password',
    ]);

    $contract = Contract::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'status' => 'active',
    ]);

    $this->actingAs($customer, 'customer')
        ->post(route('client.contracts.sign', $contract))
        ->assertRedirect();

    expect($contract->fresh()->signed_at)->not->toBeNull();
});

it('never lets a customer sign another customer contract', function () {
    $organization = Organization::factory()->create();
    $customer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'password' => 'a-strong-password',
    ]);
    $otherCustomer = Customer::factory()->create(['organization_id' => $organization->id]);

    $contract = Contract::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $otherCustomer->id,
        'status' => 'active',
    ]);

    $this->actingAs($customer, 'customer')
        ->post(route('client.contracts.sign', $contract))
        ->assertNotFound();

    expect($contract->fresh()->signed_at)->toBeNull();
});

it('refuses to sign a contract that is not active', function () {
    $organization = Organization::factory()->create();
    $customer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'password' => 'a-strong-password',
    ]);

    $contract = Contract::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'status' => 'ended',
    ]);

    $this->actingAs($customer, 'customer')
        ->post(route('client.contracts.sign', $contract))
        ->assertStatus(409);

    expect($contract->fresh()->signed_at)->toBeNull();
});
