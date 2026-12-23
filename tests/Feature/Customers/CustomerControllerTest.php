<?php

use App\Enums\OrganizationRole;
use App\Models\ActivityLog;
use App\Models\Customer;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Support\TenantContext;
use Illuminate\Support\Facades\Hash;

function makeOwnerForCustomerController(): array
{
    $organization = Organization::factory()->create();
    $user = User::factory()->create(['email_verified_at' => now()]);

    OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $user->id,
    ]);

    return [$organization, $user];
}

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('lists customers scoped to the active organization', function () {
    [$organization, $owner] = makeOwnerForCustomerController();
    [$otherOrganization] = makeOwnerForCustomerController();

    Customer::factory()->create(['organization_id' => $organization->id, 'name' => 'Mine']);
    Customer::factory()->create(['organization_id' => $otherOrganization->id, 'name' => 'Not mine']);

    $response = $this->actingAs($owner)->get(route('customers.index'));

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('customers/index')
        ->has('customers.data', 1)
        ->where('customers.data.0.name', 'Mine')
    );
});

it('filters customers by search term across name, email, phone and customer number', function () {
    [$organization, $owner] = makeOwnerForCustomerController();

    Customer::factory()->create(['organization_id' => $organization->id, 'name' => 'Alpha Cleaning', 'email' => 'alpha@example.test']);
    Customer::factory()->create(['organization_id' => $organization->id, 'name' => 'Beta Services', 'email' => 'beta@example.test']);

    $response = $this->actingAs($owner)->get(route('customers.index', ['search' => 'Alpha']));

    $response->assertInertia(fn ($page) => $page
        ->has('customers.data', 1)
        ->where('customers.data.0.name', 'Alpha Cleaning')
    );
});

it('defaults to active customers and can show archived ones explicitly', function () {
    [$organization, $owner] = makeOwnerForCustomerController();

    Customer::factory()->create(['organization_id' => $organization->id, 'name' => 'Active One']);
    Customer::factory()->archived()->create(['organization_id' => $organization->id, 'name' => 'Archived One']);

    $this->actingAs($owner)
        ->get(route('customers.index'))
        ->assertInertia(fn ($page) => $page->has('customers.data', 1)->where('customers.data.0.name', 'Active One'));

    $this->actingAs($owner)
        ->get(route('customers.index', ['status' => 'archived']))
        ->assertInertia(fn ($page) => $page->has('customers.data', 1)->where('customers.data.0.name', 'Archived One'));
});

it('creates a customer with a sequential customer number and logs the activity', function () {
    [, $owner] = makeOwnerForCustomerController();

    $response = $this->actingAs($owner)->post(route('customers.store'), [
        'name' => 'Clean Partners LLC',
        'email' => 'contact@cleanpartners.test',
        'phone' => '+1 512 555 0100',
    ]);

    $response->assertRedirect(route('customers.index'));

    $customer = Customer::where('name', 'Clean Partners LLC')->first();

    expect($customer)->not->toBeNull()
        ->and($customer->customer_number)->toBe('CL-0001')
        ->and($customer->status->value)->toBe('active')
        ->and(ActivityLog::where('action', 'customer.created')->where('subject_id', $customer->id)->exists())->toBeTrue();
});

it('grants client portal access when a password is supplied at creation', function () {
    [, $owner] = makeOwnerForCustomerController();

    $this->actingAs($owner)->post(route('customers.store'), [
        'name' => 'Clean Partners LLC',
        'email' => 'contact@cleanpartners.test',
        'password' => 'a-strong-password',
    ]);

    $customer = Customer::where('name', 'Clean Partners LLC')->first();

    expect($customer->hasPortalAccess())->toBeTrue()
        ->and(Hash::check('a-strong-password', $customer->password))->toBeTrue();
});

it('never grants client portal access when the password field is left blank at creation', function () {
    [, $owner] = makeOwnerForCustomerController();

    $this->actingAs($owner)->post(route('customers.store'), [
        'name' => 'Clean Partners LLC',
    ]);

    expect(Customer::where('name', 'Clean Partners LLC')->first()->hasPortalAccess())->toBeFalse();
});

it('leaving the password field blank on update never revokes an already-granted portal access', function () {
    [$organization, $owner] = makeOwnerForCustomerController();
    $customer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'password' => 'the-original-password',
    ]);
    $originalHash = $customer->password;

    $this->actingAs($owner)->patch(route('customers.update', $customer->id), [
        'name' => $customer->name,
    ])->assertRedirect(route('customers.index'));

    expect($customer->fresh()->password)->toBe($originalHash);
});

it('updates the client portal password when a new one is supplied', function () {
    [$organization, $owner] = makeOwnerForCustomerController();
    $customer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'password' => 'the-original-password',
    ]);

    $this->actingAs($owner)->patch(route('customers.update', $customer->id), [
        'name' => $customer->name,
        'password' => 'a-brand-new-password',
    ])->assertRedirect(route('customers.index'));

    expect(Hash::check('a-brand-new-password', $customer->fresh()->password))->toBeTrue();
});

it('increments the customer number sequentially within the same organization', function () {
    [, $owner] = makeOwnerForCustomerController();

    $this->actingAs($owner)->post(route('customers.store'), ['name' => 'First']);
    $this->actingAs($owner)->post(route('customers.store'), ['name' => 'Second']);

    expect(Customer::where('name', 'First')->first()->customer_number)->toBe('CL-0001')
        ->and(Customer::where('name', 'Second')->first()->customer_number)->toBe('CL-0002');
});

it('rejects customer creation without required fields', function () {
    [, $owner] = makeOwnerForCustomerController();

    $this->actingAs($owner)
        ->post(route('customers.store'), ['name' => ''])
        ->assertSessionHasErrors(['name']);

    expect(Customer::count())->toBe(0);
});

it('flags a potential duplicate by email without creating the customer, then allows explicit confirmation', function () {
    [$organization, $owner] = makeOwnerForCustomerController();

    Customer::factory()->create([
        'organization_id' => $organization->id,
        'name' => 'Existing Client',
        'email' => 'shared@example.test',
    ]);

    $response = $this->actingAs($owner)->post(route('customers.store'), [
        'name' => 'New Client Same Email',
        'email' => 'shared@example.test',
    ]);

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('customers/create')
        ->has('duplicateWarning.matches', 1)
        ->where('duplicateWarning.matches.0.email', 'shared@example.test')
    );
    expect(Customer::count())->toBe(1);

    $this->actingAs($owner)->post(route('customers.store'), [
        'name' => 'New Client Same Email',
        'email' => 'shared@example.test',
        'confirm_duplicate' => true,
    ])->assertRedirect(route('customers.index'));

    expect(Customer::count())->toBe(2);
});

it('updates a customer and logs the activity', function () {
    [$organization, $owner] = makeOwnerForCustomerController();
    $customer = Customer::factory()->create(['organization_id' => $organization->id, 'name' => 'Old Name']);

    $this->actingAs($owner)
        ->patch(route('customers.update', $customer), ['name' => 'New Name'])
        ->assertRedirect(route('customers.index'));

    expect($customer->refresh()->name)->toBe('New Name')
        ->and(ActivityLog::where('action', 'customer.updated')->where('subject_id', $customer->id)->exists())->toBeTrue();
});

it('archives and restores a customer', function () {
    [$organization, $owner] = makeOwnerForCustomerController();
    $customer = Customer::factory()->create(['organization_id' => $organization->id]);

    $this->actingAs($owner)->post(route('customers.archive', $customer))->assertRedirect();
    expect($customer->refresh()->status->value)->toBe('archived');

    $this->actingAs($owner)->post(route('customers.restore', $customer))->assertRedirect();
    expect($customer->refresh()->status->value)->toBe('active');
});

it('denies employees access to the customers module', function () {
    $organization = Organization::factory()->create();
    $employeeUser = User::factory()->create(['email_verified_at' => now()]);

    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $employeeUser->id,
        'role' => OrganizationRole::Employee,
    ]);

    $this->actingAs($employeeUser)->get(route('customers.index'))->assertForbidden();
    $this->actingAs($employeeUser)->get(route('customers.create'))->assertForbidden();
    $this->actingAs($employeeUser)->post(route('customers.store'), ['name' => 'Nope'])->assertForbidden();

    expect(Customer::count())->toBe(0);
});

it('requires authentication to access the customers module', function () {
    $this->get(route('customers.index'))->assertRedirect(route('login'));
});
