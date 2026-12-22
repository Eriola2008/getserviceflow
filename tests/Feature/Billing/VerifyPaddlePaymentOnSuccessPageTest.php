<?php

use App\Enums\SubscriptionPlan;
use App\Enums\SubscriptionStatus;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\Subscription;
use App\Models\User;
use Illuminate\Support\Facades\Http;

/**
 * Paddle ne peut livrer AUCUN webhook vers `127.0.0.1` (développement local) — sans ce chemin de
 * vérification directe via l'API Paddle au retour de checkout, la page Billing restait bloquée
 * sur "Subscribe" indéfiniment après un paiement sandbox pourtant réussi. Voir
 * `BillingController::success()`, `FetchPaddleTransaction`, `ApplyPaddleRenewalTransaction`.
 */
function makeOwnerForSuccessPage(): array
{
    $organization = Organization::factory()->create();
    $user = User::factory()->create(['email_verified_at' => now()]);

    OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $user->id,
    ]);

    return [$organization, $user];
}

function fakeCompletedTransaction(int $organizationId, string $priceId, string $transactionId = 'txn_123'): void
{
    Http::fake([
        '*/transactions/*' => Http::response([
            'data' => [
                'id' => $transactionId,
                'status' => 'completed',
                'items' => [['price' => ['id' => $priceId]]],
                'billed_at' => now()->toIso8601String(),
                'custom_data' => ['organization_id' => $organizationId],
            ],
        ], 200),
    ]);
}

beforeEach(function () {
    config(['paddle.api_key' => 'sk_test_123', 'paddle.renewal_price_ids' => [
        'starter' => [1 => 'pri_starter_1m', 3 => 'pri_starter_3m', 6 => 'pri_starter_6m'],
        'growth' => [1 => 'pri_growth_1m', 3 => 'pri_growth_3m', 6 => 'pri_growth_6m'],
        'pro' => [1 => 'pri_pro_1m', 3 => 'pri_pro_3m', 6 => 'pri_pro_6m'],
    ]]);
});

it('activates the subscription immediately by verifying the transaction directly with paddle, no webhook needed', function () {
    [$organization, $owner] = makeOwnerForSuccessPage();
    $subscription = Subscription::factory()->create([
        'organization_id' => $organization->id,
        'status' => SubscriptionStatus::None,
        'plan' => null,
        'current_period_end' => null,
    ]);

    fakeCompletedTransaction($organization->id, 'pri_growth_3m');

    $response = $this->actingAs($owner)->get(route('billing.success', ['_ptxn' => 'txn_123']));

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('billing/success')
        ->where('verified', true)
        ->where('plan', 'growth')
    );

    $fresh = $subscription->fresh();
    expect($fresh->status)->toBe(SubscriptionStatus::Active)
        ->and($fresh->plan)->toBe(SubscriptionPlan::Growth)
        ->and($fresh->last_renewal_transaction_id)->toBe('txn_123');
});

it('shows the cautious pending message, never a false "active", when no _ptxn is present', function () {
    [$organization, $owner] = makeOwnerForSuccessPage();
    Subscription::factory()->create(['organization_id' => $organization->id, 'status' => SubscriptionStatus::None]);

    Http::fake();

    $response = $this->actingAs($owner)->get(route('billing.success'));

    $response->assertInertia(fn ($page) => $page->where('verified', false));
    Http::assertNotSent(fn ($request) => str_contains($request->url(), 'paddle.com'));
});

it('never activates a subscription from a transaction belonging to a different organization', function () {
    [$organization, $owner] = makeOwnerForSuccessPage();
    $otherOrganization = Organization::factory()->create();
    $subscription = Subscription::factory()->create([
        'organization_id' => $organization->id,
        'status' => SubscriptionStatus::None,
        'plan' => null,
    ]);

    // Simule un visiteur collant l'URL `_ptxn=...` de quelqu'un d'autre dans sa barre d'adresse.
    fakeCompletedTransaction($otherOrganization->id, 'pri_growth_3m');

    $response = $this->actingAs($owner)->get(route('billing.success', ['_ptxn' => 'txn_123']));

    $response->assertInertia(fn ($page) => $page->where('verified', false));
    expect($subscription->fresh()->status)->toBe(SubscriptionStatus::None);
});

it('never activates a subscription when the transaction is not yet completed', function () {
    [$organization, $owner] = makeOwnerForSuccessPage();
    $subscription = Subscription::factory()->create(['organization_id' => $organization->id, 'status' => SubscriptionStatus::None]);

    Http::fake([
        '*/transactions/*' => Http::response([
            'data' => [
                'id' => 'txn_123',
                'status' => 'billed',
                'items' => [['price' => ['id' => 'pri_growth_3m']]],
                'custom_data' => ['organization_id' => $organization->id],
            ],
        ], 200),
    ]);

    $response = $this->actingAs($owner)->get(route('billing.success', ['_ptxn' => 'txn_123']));

    $response->assertInertia(fn ($page) => $page->where('verified', false));
    expect($subscription->fresh()->status)->toBe(SubscriptionStatus::None);
});

it('never extends the subscription twice for the same transaction (idempotent across repeated visits)', function () {
    [$organization, $owner] = makeOwnerForSuccessPage();
    $subscription = Subscription::factory()->create([
        'organization_id' => $organization->id,
        'status' => SubscriptionStatus::Active,
        'plan' => SubscriptionPlan::Growth,
        'current_period_end' => '2027-01-18T00:00:00Z',
    ]);

    fakeCompletedTransaction($organization->id, 'pri_growth_3m');

    $this->actingAs($owner)->get(route('billing.success', ['_ptxn' => 'txn_123']))
        ->assertInertia(fn ($page) => $page->where('verified', true));

    $firstPeriodEnd = $subscription->fresh()->current_period_end;

    // Refresh de la page (ou webhook arrivant malgré tout après coup, voir
    // ApplyPaddleRenewalTransactionTest) pour la MÊME transaction : ne doit jamais prolonger une
    // seconde fois pour un seul paiement réel.
    $this->actingAs($owner)->get(route('billing.success', ['_ptxn' => 'txn_123']))
        ->assertInertia(fn ($page) => $page->where('verified', true));

    expect($subscription->fresh()->current_period_end->equalTo($firstPeriodEnd))->toBeTrue();
});

it('restricts the success page to owners, same as the billing page itself', function () {
    $organization = Organization::factory()->create();
    $manager = User::factory()->create(['email_verified_at' => now()]);
    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $manager->id,
        'role' => 'manager',
    ]);

    $this->actingAs($manager)->get(route('billing.success'))->assertForbidden();
});
