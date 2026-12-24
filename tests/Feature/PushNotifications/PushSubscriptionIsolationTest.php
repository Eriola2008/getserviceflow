<?php

use App\Models\Customer;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Support\TenantContext;
use NotificationChannels\WebPush\PushSubscription;

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

/**
 * Neither `PushSubscriptionController` (guard `web`) nor `Client\ClientPushSubscriptionController`
 * (guard `customer`) ever accept a target user/customer id from the request — both always act on
 * `$request->user()`/`$request->user('customer')`, the currently authenticated model. There is no
 * route parameter an attacker could swap to reach someone else's subscription, so these tests
 * verify that guarantee holds at the storage layer: one identity's subscription is never visible
 * to, nor deletable by, another.
 */
it('stores a web user push subscription scoped to that user only', function () {
    $organization = Organization::factory()->create();
    $owner = User::factory()->create();
    OrganizationMember::factory()->owner()->create(['organization_id' => $organization->id, 'user_id' => $owner->id]);

    $this->actingAs($owner)->postJson(route('push-subscriptions.store'), [
        'endpoint' => 'https://fcm.googleapis.com/send/owner-endpoint',
        'keys' => ['p256dh' => 'owner-key', 'auth' => 'owner-token'],
    ])->assertOk();

    $subscription = PushSubscription::where('endpoint', 'https://fcm.googleapis.com/send/owner-endpoint')->first();

    expect($subscription)->not->toBeNull()
        ->and($subscription->subscribable_id)->toEqual($owner->id)
        ->and($subscription->subscribable_type)->toBe($owner->getMorphClass());
});

it('never lets one web user delete another web user\'s push subscription', function () {
    $organization = Organization::factory()->create();
    $ownerA = User::factory()->create();
    $ownerB = User::factory()->create();
    OrganizationMember::factory()->owner()->create(['organization_id' => $organization->id, 'user_id' => $ownerA->id]);
    OrganizationMember::factory()->owner()->create(['organization_id' => $organization->id, 'user_id' => $ownerB->id]);

    $ownerA->updatePushSubscription(endpoint: 'https://fcm.googleapis.com/send/a-endpoint', key: 'a-key', token: 'a-token');

    $this->actingAs($ownerB)->deleteJson(route('push-subscriptions.destroy'), [
        'endpoint' => 'https://fcm.googleapis.com/send/a-endpoint',
    ])->assertOk();

    expect(PushSubscription::where('endpoint', 'https://fcm.googleapis.com/send/a-endpoint')->exists())->toBeTrue();
});

it('stores a client portal customer push subscription scoped to that customer only', function () {
    $organization = Organization::factory()->create();
    $customer = Customer::factory()->create(['organization_id' => $organization->id]);

    $this->actingAs($customer, 'customer')->postJson(route('client.push-subscriptions.store'), [
        'endpoint' => 'https://fcm.googleapis.com/send/customer-endpoint',
        'keys' => ['p256dh' => 'customer-key', 'auth' => 'customer-token'],
    ])->assertOk();

    $subscription = PushSubscription::where('endpoint', 'https://fcm.googleapis.com/send/customer-endpoint')->first();

    expect($subscription)->not->toBeNull()
        ->and($subscription->subscribable_id)->toEqual($customer->id)
        ->and($subscription->subscribable_type)->toBe($customer->getMorphClass());
});

it('never lets one customer delete another customer\'s push subscription, even across organizations', function () {
    $orgA = Organization::factory()->create();
    $orgB = Organization::factory()->create();
    $customerA = Customer::factory()->create(['organization_id' => $orgA->id]);
    $customerB = Customer::factory()->create(['organization_id' => $orgB->id]);

    $customerA->updatePushSubscription(endpoint: 'https://fcm.googleapis.com/send/customer-a-endpoint', key: 'a-key', token: 'a-token');

    $this->actingAs($customerB, 'customer')->deleteJson(route('client.push-subscriptions.destroy'), [
        'endpoint' => 'https://fcm.googleapis.com/send/customer-a-endpoint',
    ])->assertOk();

    expect(PushSubscription::where('endpoint', 'https://fcm.googleapis.com/send/customer-a-endpoint')->exists())->toBeTrue();
});

it('never lets a customer session reach the web-guard push-subscription routes', function () {
    // Deliberately not `actingAs($customer, 'customer')`: that helper also flips the
    // app's default auth guard (`Auth::shouldUse()`), which would make the plain `auth`
    // middleware (no guard specified, resolves to the default) pass for the wrong reason.
    // A real browser session only ever authenticates the one guard its cookie belongs to,
    // so we set the `customer` guard's user directly and leave the default guard alone.
    $organization = Organization::factory()->create();
    $customer = Customer::factory()->create(['organization_id' => $organization->id]);
    $this->app['auth']->guard('customer')->setUser($customer);

    $this->postJson(route('push-subscriptions.store'), [
        'endpoint' => 'https://fcm.googleapis.com/send/cross-guard-endpoint',
        'keys' => ['p256dh' => 'k', 'auth' => 't'],
    ])->assertUnauthorized();
});

it('never lets a web user session reach the client-guard push-subscription routes', function () {
    $organization = Organization::factory()->create();
    $owner = User::factory()->create();
    OrganizationMember::factory()->owner()->create(['organization_id' => $organization->id, 'user_id' => $owner->id]);
    $this->app['auth']->guard('web')->setUser($owner);

    $this->postJson(route('client.push-subscriptions.store'), [
        'endpoint' => 'https://fcm.googleapis.com/send/cross-guard-endpoint-2',
        'keys' => ['p256dh' => 'k', 'auth' => 't'],
    ])->assertUnauthorized();
});
