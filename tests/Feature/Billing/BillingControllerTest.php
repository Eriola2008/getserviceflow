<?php

use App\Enums\OrganizationRole;
use App\Enums\SubscriptionStatus;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\Subscription;
use App\Models\User;
use App\Support\TenantContext;
use Illuminate\Support\Facades\Http;

/**
 * Mission Paddle. `BillingController::index()` est restreint owner (même Gate que
 * `/organization`) et ne doit jamais exposer `api_key`/`webhook_secret` au frontend.
 */
function makeOwnerForBillingController(): array
{
    $organization = Organization::factory()->create();
    $user = User::factory()->create(['email_verified_at' => now()]);

    OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $user->id,
    ]);

    return [$organization, $user];
}

function makeManagerForBillingController(): array
{
    $organization = Organization::factory()->create();
    $user = User::factory()->create(['email_verified_at' => now()]);

    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $user->id,
        'role' => OrganizationRole::Manager,
    ]);

    return [$organization, $user];
}

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('is restricted to owners, never manager or employee', function () {
    [, $manager] = makeManagerForBillingController();

    $this->actingAs($manager)->get(route('billing.index'))->assertForbidden();
});

it('never exposes paddle api_key or webhook_secret to the frontend', function () {
    config(['paddle.api_key' => 'sk_live_secret', 'paddle.webhook_secret' => 'whsec_secret']);
    [, $owner] = makeOwnerForBillingController();

    $response = $this->actingAs($owner)->get(route('billing.index'));

    $response->assertOk();
    $response->assertDontSee('sk_live_secret', false);
    $response->assertDontSee('whsec_secret', false);
});

it('reports no subscription when none exists yet', function () {
    [, $owner] = makeOwnerForBillingController();

    $response = $this->actingAs($owner)->get(route('billing.index'));

    $response->assertInertia(fn ($page) => $page
        ->component('billing/index')
        ->where('subscription.status', 'none')
        ->where('manageSubscriptionUrl', null)
    );
});

/**
 * Demande explicite (2026-12-24) : "Afficher TOUJOURS plan/statut/date début/date expiration/
 * jours restants" — avant un premier paiement réel, `current_period_start`/`current_period_end`
 * restent `null` pendant l'essai, ce qui masquait tout ce bloc sur la page. `display_period_*`
 * doit rester renseigné dans ce cas précis, en retombant sur les dates d'essai.
 */
it('always shows period start/end/days remaining during a trial, never null before any real payment', function () {
    [$organization, $owner] = makeOwnerForBillingController();

    Subscription::factory()->create([
        'organization_id' => $organization->id,
        'status' => SubscriptionStatus::Trialing,
        'current_period_start' => null,
        'current_period_end' => null,
        'trial_ends_at' => now()->addDays(10),
    ]);

    $response = $this->actingAs($owner)->get(route('billing.index'));

    $response->assertInertia(fn ($page) => $page
        ->component('billing/index')
        ->where('subscription.current_period_start', null)
        ->where('subscription.current_period_end', null)
        ->whereNot('subscription.display_period_start', null)
        ->whereNot('subscription.display_period_end', null)
        ->where('subscription.display_days_remaining', 10)
    );
});

it('flags paddle as not ready when client_side_token or any of the 9 duration price_ids is missing', function () {
    config([
        'paddle.client_side_token' => null,
        'paddle.renewal_price_ids' => ['growth' => [1 => 'pri_1m', 3 => 'pri_3m', 6 => 'pri_6m']],
    ]);
    [$organization, $owner] = makeOwnerForBillingController();
    Subscription::factory()->create(['organization_id' => $organization->id, 'plan' => 'growth']);

    $this->actingAs($owner)->get(route('billing.index'))->assertInertia(fn ($page) => $page
        ->where('paddle.ready', false)
    );
});

/**
 * Correction explicite (limites d'employés par formule) : la page Billing permet désormais de
 * changer de formule, pas seulement de renouveler celle déjà choisie — `paddle.ready` exige donc
 * les 9 price_id (3 formules x 1/3/6 mois), jamais seulement les 3 de la formule actuelle.
 */
it('flags paddle as ready once client_side_token and all 9 duration price_ids (3 plans x 1/3/6 months) are configured', function () {
    config([
        'paddle.client_side_token' => 'live_abc',
        'paddle.renewal_price_ids' => [
            'starter' => [1 => 'pri_1m', 3 => 'pri_3m', 6 => 'pri_6m'],
            'growth' => [1 => 'pri_1m', 3 => 'pri_3m', 6 => 'pri_6m'],
            'pro' => [1 => 'pri_1m', 3 => 'pri_3m', 6 => 'pri_6m'],
        ],
    ]);
    [$organization, $owner] = makeOwnerForBillingController();
    Subscription::factory()->create(['organization_id' => $organization->id, 'plan' => 'growth']);

    $this->actingAs($owner)->get(route('billing.index'))->assertInertia(fn ($page) => $page
        ->where('paddle.ready', true)
    );
});

it('flags paddle as ready regardless of whether the organization has chosen a plan yet — all 3 plans are always offered', function () {
    config([
        'paddle.client_side_token' => 'live_abc',
        'paddle.renewal_price_ids' => [
            'starter' => [1 => 'pri_1m', 3 => 'pri_3m', 6 => 'pri_6m'],
            'growth' => [1 => 'pri_1m', 3 => 'pri_3m', 6 => 'pri_6m'],
            'pro' => [1 => 'pri_1m', 3 => 'pri_3m', 6 => 'pri_6m'],
        ],
    ]);
    [, $owner] = makeOwnerForBillingController();

    $this->actingAs($owner)->get(route('billing.index'))->assertInertia(fn ($page) => $page
        ->where('paddle.ready', true)
    );
});

it('never generates a customer portal session when api_key is not configured', function () {
    config(['paddle.api_key' => null]);
    [$organization, $owner] = makeOwnerForBillingController();
    Subscription::factory()->create([
        'organization_id' => $organization->id,
        'status' => SubscriptionStatus::Active,
        'paddle_customer_id' => 'ctm_123',
    ]);

    Http::fake();

    $this->actingAs($owner)->get(route('billing.index'))->assertInertia(fn ($page) => $page
        ->where('manageSubscriptionUrl', null)
    );
    Http::assertNotSent(fn ($request) => str_contains($request->url(), 'paddle.com'));
});

it('generates a customer portal session url once a paddle_customer_id exists and api_key is configured', function () {
    config(['paddle.api_key' => 'sk_test_123', 'paddle.sandbox' => true]);
    [$organization, $owner] = makeOwnerForBillingController();
    Subscription::factory()->create([
        'organization_id' => $organization->id,
        'status' => SubscriptionStatus::Active,
        'paddle_customer_id' => 'ctm_123',
        'paddle_subscription_id' => 'sub_123',
    ]);

    Http::fake([
        'sandbox-api.paddle.com/*' => Http::response([
            'data' => ['urls' => ['general' => ['overview' => 'https://sandbox-buy.paddle.com/portal/abc']]],
        ], 200),
    ]);

    $this->actingAs($owner)->get(route('billing.index'))->assertInertia(fn ($page) => $page
        ->where('manageSubscriptionUrl', 'https://sandbox-buy.paddle.com/portal/abc')
    );

    Http::assertSent(fn ($request) => str_contains($request->url(), '/customers/ctm_123/portal-sessions')
        && $request->hasHeader('Authorization', 'Bearer sk_test_123'));
});

it('never generates a portal session before any payment has been confirmed (no paddle_customer_id)', function () {
    config(['paddle.api_key' => 'sk_test_123']);
    [$organization, $owner] = makeOwnerForBillingController();
    Subscription::factory()->create([
        'organization_id' => $organization->id,
        'status' => SubscriptionStatus::None,
        'paddle_customer_id' => null,
    ]);

    Http::fake();

    $this->actingAs($owner)->get(route('billing.index'));

    Http::assertNotSent(fn ($request) => str_contains($request->url(), 'paddle.com'));
});

it('fails gracefully without crashing the page when the paddle api call fails', function () {
    config(['paddle.api_key' => 'sk_test_123']);
    [$organization, $owner] = makeOwnerForBillingController();
    Subscription::factory()->create([
        'organization_id' => $organization->id,
        'status' => SubscriptionStatus::PastDue,
        'paddle_customer_id' => 'ctm_123',
    ]);

    Http::fake(['*' => Http::response(null, 500)]);

    $response = $this->actingAs($owner)->get(route('billing.index'));

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page->where('manageSubscriptionUrl', null));
});

it('only shows the billing owner their own organization subscription, never another organization\'s', function () {
    [$organizationA, $ownerA] = makeOwnerForBillingController();
    [$organizationB] = makeOwnerForBillingController();

    Subscription::factory()->create([
        'organization_id' => $organizationA->id,
        'status' => SubscriptionStatus::Active,
    ]);
    Subscription::factory()->create([
        'organization_id' => $organizationB->id,
        'status' => SubscriptionStatus::Canceled,
    ]);

    $this->actingAs($ownerA)->get(route('billing.index'))->assertInertia(fn ($page) => $page
        ->where('subscription.status', 'active')
    );
});
