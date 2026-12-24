<?php

use App\Models\Customer;
use App\Models\Organization;
use App\Support\TenantContext;
use Illuminate\Support\Facades\Hash;

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('lets a customer update their own profile', function () {
    $organization = Organization::factory()->create();
    $customer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'password' => 'a-strong-password',
        'name' => 'Old Name',
    ]);

    $this->actingAs($customer, 'customer')->patch(route('client.profile.update'), [
        'name' => 'New Name',
        'email' => $customer->email,
        'phone' => '555-0100',
        'address' => '99 New Street',
    ])->assertRedirect();

    expect($customer->fresh()->name)->toBe('New Name')
        ->and($customer->fresh()->phone)->toBe('555-0100');
});

it('lets a customer change their own password with their current password', function () {
    $organization = Organization::factory()->create();
    $customer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'password' => Hash::make('old-password-123'),
    ]);

    $this->actingAs($customer, 'customer')->put(route('client.profile.password'), [
        'current_password' => 'old-password-123',
        'password' => 'brand-new-password-456',
        'password_confirmation' => 'brand-new-password-456',
    ])->assertRedirect();

    expect(Hash::check('brand-new-password-456', $customer->fresh()->password))->toBeTrue();
});

it('rejects a password change with the wrong current password', function () {
    $organization = Organization::factory()->create();
    $customer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'password' => Hash::make('old-password-123'),
    ]);

    $this->actingAs($customer, 'customer')->put(route('client.profile.password'), [
        'current_password' => 'totally-wrong',
        'password' => 'brand-new-password-456',
        'password_confirmation' => 'brand-new-password-456',
    ])->assertSessionHasErrors('current_password');

    expect(Hash::check('old-password-123', $customer->fresh()->password))->toBeTrue();
});
