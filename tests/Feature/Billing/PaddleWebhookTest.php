<?php

use App\Enums\SubscriptionPlan;
use App\Enums\SubscriptionStatus;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\Subscription;
use App\Models\TrialConsumption;
use App\Models\User;
use App\Notifications\SubscriptionActivatedNotification;
use App\Notifications\SubscriptionCanceledNotification;
use App\Notifications\SubscriptionPaymentFailedNotification;
use Illuminate\Support\Facades\Notification;

/**
 * Mission Paddle (autorisation explicite, préparation pré-Phase 10). Sécurité obligatoire
 * vérifiée ici : signature toujours contrôlée sur le corps BRUT, jamais de confiance en une
 * simple redirection, aucun traitement multiple d'un même événement, aucune clé secrète exposée.
 */
const WEBHOOK_SECRET = 'test-paddle-webhook-secret';

beforeEach(function () {
    config(['paddle.webhook_secret' => WEBHOOK_SECRET]);
});

/**
 * @return array{0: string, 1: string} [rawBody, signatureHeader]
 */
function signedPaddlePayload(array $payload, ?int $timestamp = null, ?string $secretOverride = null): array
{
    $rawBody = json_encode($payload);
    $timestamp ??= time();
    $signature = hash_hmac('sha256', "{$timestamp}:{$rawBody}", $secretOverride ?? WEBHOOK_SECRET);

    return [$rawBody, "ts={$timestamp};h1={$signature}"];
}

function postPaddleWebhook(string $rawBody, ?string $signatureHeader)
{
    return test()->call(
        'POST',
        route('paddle.webhook'),
        server: array_filter([
            'CONTENT_TYPE' => 'application/json',
            'HTTP_PADDLE_SIGNATURE' => $signatureHeader,
        ]),
        content: $rawBody,
    );
}

function subscriptionActivatedPayload(int $organizationId, string $eventId = 'evt_1'): array
{
    return [
        'event_id' => $eventId,
        'event_type' => 'subscription.activated',
        'data' => [
            'id' => 'sub_123',
            'customer_id' => 'ctm_123',
            'status' => 'active',
            'items' => [['price' => ['id' => 'pri_49usd']]],
            'current_billing_period' => ['ends_at' => '2027-01-15T00:00:00Z'],
            'custom_data' => ['organization_id' => $organizationId],
        ],
    ];
}

it('rejects a webhook with no signature header at all', function () {
    $organization = Organization::factory()->create();
    [$rawBody] = signedPaddlePayload(subscriptionActivatedPayload($organization->id));

    postPaddleWebhook($rawBody, null)->assertStatus(401);

    expect(Subscription::where('organization_id', $organization->id)->exists())->toBeFalse();
});

it('rejects a webhook whose signature does not match the raw body (tampered payload)', function () {
    $organization = Organization::factory()->create();
    [$rawBody, $signature] = signedPaddlePayload(subscriptionActivatedPayload($organization->id));

    // Le corps est modifié APRÈS la signature — simule une interception/altération en transit.
    $tamperedBody = str_replace('active', 'canceled', $rawBody);

    postPaddleWebhook($tamperedBody, $signature)->assertStatus(401);

    expect(Subscription::where('organization_id', $organization->id)->exists())->toBeFalse();
});

it('rejects a webhook signed with the wrong secret', function () {
    $organization = Organization::factory()->create();
    [$rawBody, $signature] = signedPaddlePayload(subscriptionActivatedPayload($organization->id), secretOverride: 'wrong-secret');

    postPaddleWebhook($rawBody, $signature)->assertStatus(401);

    expect(Subscription::where('organization_id', $organization->id)->exists())->toBeFalse();
});

it('rejects a webhook with a timestamp far outside the replay tolerance window, even with a valid signature', function () {
    $organization = Organization::factory()->create();
    [$rawBody, $signature] = signedPaddlePayload(subscriptionActivatedPayload($organization->id), timestamp: time() - 3600);

    postPaddleWebhook($rawBody, $signature)->assertStatus(401);
});

it('activates the matching organization subscription on a validly signed subscription.activated event', function () {
    $organization = Organization::factory()->create();
    [$rawBody, $signature] = signedPaddlePayload(subscriptionActivatedPayload($organization->id));

    postPaddleWebhook($rawBody, $signature)->assertOk();

    $subscription = Subscription::where('organization_id', $organization->id)->first();

    expect($subscription)->not->toBeNull()
        ->and($subscription->status)->toBe(SubscriptionStatus::Active)
        ->and($subscription->paddle_subscription_id)->toBe('sub_123')
        ->and($subscription->price_id)->toBe('pri_49usd');
});

it('emails the owner once when the subscription first becomes active, but never on redelivery of the same status', function () {
    Notification::fake();

    $organization = Organization::factory()->create();
    $owner = User::factory()->create(['email' => 'owner@example.test']);
    OrganizationMember::factory()->owner()->create(['organization_id' => $organization->id, 'user_id' => $owner->id]);

    [$rawBody, $signature] = signedPaddlePayload(subscriptionActivatedPayload($organization->id));
    postPaddleWebhook($rawBody, $signature)->assertOk();

    $redeliveryPayload = subscriptionActivatedPayload($organization->id, eventId: 'evt_redelivery');
    [$body2, $sig2] = signedPaddlePayload($redeliveryPayload);
    postPaddleWebhook($body2, $sig2)->assertOk();

    Notification::assertSentToTimes($owner, SubscriptionActivatedNotification::class, 1);
});

it('shows subscription activation in the owner in-app notification bell, not just by email', function () {
    Notification::fake();

    $organization = Organization::factory()->create();
    $owner = User::factory()->create(['email' => 'owner@example.test']);
    OrganizationMember::factory()->owner()->create(['organization_id' => $organization->id, 'user_id' => $owner->id]);

    [$rawBody, $signature] = signedPaddlePayload(subscriptionActivatedPayload($organization->id));
    postPaddleWebhook($rawBody, $signature)->assertOk();

    Notification::assertSentTo(
        $owner,
        SubscriptionActivatedNotification::class,
        fn (SubscriptionActivatedNotification $notification, array $channels) => $channels === ['mail', 'database'],
    );
});

it('derives the subscription plan from the paddle price_id actually billed, via config(paddle.price_ids)', function () {
    config(['paddle.price_ids' => ['starter' => 'pri_19usd', 'growth' => 'pri_49usd', 'pro' => 'pri_99usd']]);

    $organization = Organization::factory()->create();
    [$rawBody, $signature] = signedPaddlePayload(subscriptionActivatedPayload($organization->id));

    postPaddleWebhook($rawBody, $signature)->assertOk();

    expect(Subscription::where('organization_id', $organization->id)->first()->plan)
        ->toBe(SubscriptionPlan::Growth);
});

it('leaves the plan null when the billed price_id matches no configured plan', function () {
    config(['paddle.price_ids' => ['starter' => 'pri_19usd', 'growth' => 'pri_other', 'pro' => 'pri_99usd']]);

    $organization = Organization::factory()->create();
    [$rawBody, $signature] = signedPaddlePayload(subscriptionActivatedPayload($organization->id));

    postPaddleWebhook($rawBody, $signature)->assertOk();

    expect(Subscription::where('organization_id', $organization->id)->first()->plan)->toBeNull();
});

it('never processes the same Paddle event twice, even when delivered more than once', function () {
    $organization = Organization::factory()->create();
    $payload = subscriptionActivatedPayload($organization->id, eventId: 'evt_duplicate');
    [$rawBody, $signature] = signedPaddlePayload($payload);

    postPaddleWebhook($rawBody, $signature)->assertOk();
    expect(Subscription::where('organization_id', $organization->id)->count())->toBe(1);

    // Paddle documente explicitement des livraisons dupliquées (retries réseau) — même ID
    // d'événement, doit être ignoré silencieusement la seconde fois.
    DB::table('subscriptions')->where('organization_id', $organization->id)->update(['status' => 'canceled']);

    postPaddleWebhook($rawBody, $signature)->assertOk();

    // Le second appel n'a pas retraité l'événement : le statut manuellement forcé à "canceled"
    // ci-dessus (pour détecter un retraitement) n'a pas été écrasé par un second "active".
    expect(Subscription::where('organization_id', $organization->id)->first()->status)->toBe(SubscriptionStatus::Canceled);
});

it('downgrades the subscription status on a subsequent subscription.canceled event', function () {
    $organization = Organization::factory()->create();
    [$rawBody, $signature] = signedPaddlePayload(subscriptionActivatedPayload($organization->id));
    postPaddleWebhook($rawBody, $signature)->assertOk();

    $cancelPayload = subscriptionActivatedPayload($organization->id, eventId: 'evt_cancel');
    $cancelPayload['event_type'] = 'subscription.canceled';
    $cancelPayload['data']['status'] = 'canceled';
    [$cancelBody, $cancelSignature] = signedPaddlePayload($cancelPayload);

    postPaddleWebhook($cancelBody, $cancelSignature)->assertOk();

    expect(Subscription::where('organization_id', $organization->id)->first()->status)->toBe(SubscriptionStatus::Canceled);
});

it('emails the owner once when the subscription transitions to past_due', function () {
    Notification::fake();

    $organization = Organization::factory()->create();
    $owner = User::factory()->create(['email' => 'owner@example.test']);
    OrganizationMember::factory()->owner()->create(['organization_id' => $organization->id, 'user_id' => $owner->id]);

    [$rawBody, $signature] = signedPaddlePayload(subscriptionActivatedPayload($organization->id));
    postPaddleWebhook($rawBody, $signature)->assertOk();

    $pastDuePayload = subscriptionActivatedPayload($organization->id, eventId: 'evt_past_due');
    $pastDuePayload['data']['status'] = 'past_due';
    [$body, $sig] = signedPaddlePayload($pastDuePayload);
    postPaddleWebhook($body, $sig)->assertOk();

    Notification::assertSentToTimes($owner, SubscriptionPaymentFailedNotification::class, 1);
});

it('emails the owner once when the subscription is canceled, but never on redelivery of the same status', function () {
    Notification::fake();

    $organization = Organization::factory()->create();
    $owner = User::factory()->create(['email' => 'owner@example.test']);
    OrganizationMember::factory()->owner()->create(['organization_id' => $organization->id, 'user_id' => $owner->id]);

    [$rawBody, $signature] = signedPaddlePayload(subscriptionActivatedPayload($organization->id));
    postPaddleWebhook($rawBody, $signature)->assertOk();

    $cancelPayload = subscriptionActivatedPayload($organization->id, eventId: 'evt_cancel_notif');
    $cancelPayload['event_type'] = 'subscription.canceled';
    $cancelPayload['data']['status'] = 'canceled';
    [$body, $sig] = signedPaddlePayload($cancelPayload);
    postPaddleWebhook($body, $sig)->assertOk();

    // Un second événement "canceled" (statut déjà canceled) ne doit jamais renvoyer l'e-mail.
    $cancelPayload2 = subscriptionActivatedPayload($organization->id, eventId: 'evt_cancel_notif_2');
    $cancelPayload2['event_type'] = 'subscription.canceled';
    $cancelPayload2['data']['status'] = 'canceled';
    [$body2, $sig2] = signedPaddlePayload($cancelPayload2);
    postPaddleWebhook($body2, $sig2)->assertOk();

    Notification::assertSentToTimes($owner, SubscriptionCanceledNotification::class, 1);
});

it('ignores a webhook that cannot be matched to any organization', function () {
    [$rawBody, $signature] = signedPaddlePayload(subscriptionActivatedPayload(999999));

    postPaddleWebhook($rawBody, $signature)->assertOk();

    expect(Subscription::count())->toBe(0);
});

it('never requires a CSRF token on the webhook endpoint', function () {
    // Vérifie l'exception CSRF réellement appliquée (bootstrap/app.php) plutôt que de supposer
    // qu'elle fonctionne : ce test échouerait (419) si l'exception était retirée par erreur.
    $organization = Organization::factory()->create();
    [$rawBody, $signature] = signedPaddlePayload(subscriptionActivatedPayload($organization->id));

    postPaddleWebhook($rawBody, $signature)->assertStatus(200);
});

/**
 * Correction explicite (audit permissions, Partie 2.3) : abonnements successifs à durée choisie
 * (1/3/6 mois), un paiement PONCTUEL (`transaction.completed`), jamais un cycle `subscription.*`
 * récurrent — voir `ProcessPaddleWebhookEvent::handleRenewalTransaction()` et `RenewSubscription`
 * pour la règle d'ancrage de date elle-même (déjà couverte exhaustivement par
 * `tests/Feature/Billing/RenewSubscriptionTest.php`, pas reproduite ici).
 */
function renewalTransactionPayload(int $organizationId, string $priceId, string $eventId = 'evt_txn_1', ?string $billedAt = null): array
{
    return [
        'event_id' => $eventId,
        'event_type' => 'transaction.completed',
        'data' => [
            'id' => 'txn_123',
            'customer_id' => 'ctm_123',
            'status' => 'completed',
            'items' => [['price' => ['id' => $priceId]]],
            'billed_at' => $billedAt ?? now()->toIso8601String(),
            'custom_data' => ['organization_id' => $organizationId],
        ],
    ];
}

beforeEach(function () {
    config(['paddle.renewal_price_ids' => [
        'starter' => [1 => 'pri_starter_1m', 3 => 'pri_starter_3m', 6 => 'pri_starter_6m'],
        'growth' => [1 => 'pri_growth_1m', 3 => 'pri_growth_3m', 6 => 'pri_growth_6m'],
        'pro' => [1 => 'pri_pro_1m', 3 => 'pri_pro_3m', 6 => 'pri_pro_6m'],
    ]]);
});

it('renews an existing subscription on a validly signed transaction.completed event, anchoring the new end date', function () {
    $organization = Organization::factory()->create();
    $subscription = Subscription::factory()->create([
        'organization_id' => $organization->id,
        'status' => SubscriptionStatus::Active,
        'plan' => SubscriptionPlan::Growth,
        'current_period_end' => '2027-01-18T00:00:00Z',
    ]);

    [$rawBody, $signature] = signedPaddlePayload(
        renewalTransactionPayload($organization->id, 'pri_growth_3m', billedAt: '2027-01-15T09:00:00Z'),
    );

    postPaddleWebhook($rawBody, $signature)->assertOk();

    $fresh = $subscription->fresh();

    expect($fresh->status)->toBe(SubscriptionStatus::Active)
        ->and($fresh->plan)->toBe(SubscriptionPlan::Growth)
        // Payé avant l'échéance (18 janvier) -> ancrée depuis l'échéance, jamais la date de
        // paiement : 18 janvier + 3 mois = 18 avril, jamais 15 avril.
        ->and($fresh->current_period_end->toDateString())->toBe('2027-04-18');
});

it('switches the subscribed plan to the one actually paid for on a renewal transaction', function () {
    $organization = Organization::factory()->create();
    $subscription = Subscription::factory()->create([
        'organization_id' => $organization->id,
        'status' => SubscriptionStatus::Canceled,
        'plan' => SubscriptionPlan::Starter,
        'current_period_end' => '2026-11-01T00:00:00Z',
    ]);

    [$rawBody, $signature] = signedPaddlePayload(
        renewalTransactionPayload($organization->id, 'pri_pro_1m', billedAt: '2027-02-01T00:00:00Z'),
    );

    postPaddleWebhook($rawBody, $signature)->assertOk();

    expect($subscription->fresh()->plan)->toBe(SubscriptionPlan::Pro)
        ->and($subscription->fresh()->status)->toBe(SubscriptionStatus::Active);
});

it('ignores a renewal transaction whose price_id matches no configured plan/duration', function () {
    $organization = Organization::factory()->create();
    $subscription = Subscription::factory()->create([
        'organization_id' => $organization->id,
        'status' => SubscriptionStatus::Active,
        'plan' => SubscriptionPlan::Growth,
        'current_period_end' => '2027-01-18T00:00:00Z',
    ]);

    [$rawBody, $signature] = signedPaddlePayload(
        renewalTransactionPayload($organization->id, 'pri_unknown'),
    );

    postPaddleWebhook($rawBody, $signature)->assertOk();

    expect($subscription->fresh()->current_period_end->toDateString())->toBe('2027-01-18');
});

it('ignores a renewal transaction for an organization that never chose a plan (no Subscription row at all)', function () {
    $organization = Organization::factory()->create();

    [$rawBody, $signature] = signedPaddlePayload(
        renewalTransactionPayload($organization->id, 'pri_growth_1m'),
    );

    postPaddleWebhook($rawBody, $signature)->assertOk();

    expect(Subscription::where('organization_id', $organization->id)->exists())->toBeFalse();
});

it('locks the free trial for every active owner and emails them once, the first time a renewal transaction activates a subscription', function () {
    Notification::fake();

    $organization = Organization::factory()->create();
    $owner = User::factory()->create(['email' => 'owner@example.test']);
    OrganizationMember::factory()->owner()->create(['organization_id' => $organization->id, 'user_id' => $owner->id]);
    Subscription::factory()->create([
        'organization_id' => $organization->id,
        'status' => SubscriptionStatus::None,
        'plan' => SubscriptionPlan::Growth,
    ]);

    [$rawBody, $signature] = signedPaddlePayload(
        renewalTransactionPayload($organization->id, 'pri_growth_1m'),
    );

    postPaddleWebhook($rawBody, $signature)->assertOk();

    expect(TrialConsumption::where('user_id', $owner->id)->exists())->toBeTrue();
    Notification::assertSentToTimes($owner, SubscriptionActivatedNotification::class, 1);
});

it('never processes the same renewal transaction twice, even when delivered more than once', function () {
    $organization = Organization::factory()->create();
    $subscription = Subscription::factory()->create([
        'organization_id' => $organization->id,
        'status' => SubscriptionStatus::Active,
        'plan' => SubscriptionPlan::Growth,
        'current_period_end' => '2027-01-18T00:00:00Z',
    ]);

    $payload = renewalTransactionPayload($organization->id, 'pri_growth_1m', eventId: 'evt_txn_duplicate');
    [$rawBody, $signature] = signedPaddlePayload($payload);

    postPaddleWebhook($rawBody, $signature)->assertOk();
    expect($subscription->fresh()->current_period_end->toDateString())->toBe('2027-02-18');

    // Un second renouvellement légitime porterait la fin à mars — on réutilise volontairement le
    // MÊME event_id pour prouver qu'une redelivery Paddle n'avance pas une seconde fois la date.
    postPaddleWebhook($rawBody, $signature)->assertOk();

    expect($subscription->fresh()->current_period_end->toDateString())->toBe('2027-02-18');
});

/**
 * Distinct du test précédent (même `event_id`, dédoublonné par `paddle_webhook_events`) : ici,
 * DEUX event_id différents livrent la MÊME transaction Paddle (`data.id`) — scénario réel quand
 * `BillingController::success()` (vérification directe via l'API Paddle, voir
 * `ApplyPaddleRenewalTransactionTest`/`VerifyPaddlePaymentOnSuccessPageTest`) a déjà appliqué le
 * paiement avant que le webhook ne soit finalement livré. `last_renewal_transaction_id` est le
 * seul garde-fou qui couvre ce cas : `paddle_webhook_events` ne dédoublonne que par événement.
 */
it('never processes the same transaction twice even under two different webhook event_ids', function () {
    $organization = Organization::factory()->create();
    $subscription = Subscription::factory()->create([
        'organization_id' => $organization->id,
        'status' => SubscriptionStatus::Active,
        'plan' => SubscriptionPlan::Growth,
        'current_period_end' => '2027-01-18T00:00:00Z',
        'last_renewal_transaction_id' => 'txn_123',
    ]);

    [$rawBody, $signature] = signedPaddlePayload(
        renewalTransactionPayload($organization->id, 'pri_growth_1m', eventId: 'evt_txn_different'),
    );

    postPaddleWebhook($rawBody, $signature)->assertOk();

    // `renewalTransactionPayload()` fixe toujours `data.id` à `txn_123` — déjà marquée appliquée
    // ci-dessus : la date ne doit pas avancer malgré un `event_id` tout à fait nouveau.
    expect($subscription->fresh()->current_period_end->toDateString())->toBe('2027-01-18');
});
