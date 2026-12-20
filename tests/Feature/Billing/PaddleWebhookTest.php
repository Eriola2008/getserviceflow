<?php

use App\Enums\SubscriptionPlan;
use App\Enums\SubscriptionStatus;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\Subscription;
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

    Notification::assertSentOnDemandTimes(SubscriptionActivatedNotification::class, 1);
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

    Notification::assertSentOnDemandTimes(SubscriptionPaymentFailedNotification::class, 1);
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

    Notification::assertSentOnDemandTimes(SubscriptionCanceledNotification::class, 1);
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
