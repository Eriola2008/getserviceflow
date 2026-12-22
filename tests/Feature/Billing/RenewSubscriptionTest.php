<?php

use App\Actions\Billing\RenewSubscription;
use App\Enums\SubscriptionPlan;
use App\Enums\SubscriptionStatus;
use App\Models\Subscription;
use Illuminate\Support\Carbon;

/**
 * Correction explicite (audit permissions, Partie 2.3) : "Abonnements successifs, pas forcément
 * chaque mois" — règle d'ancrage vérifiée sur les exemples exacts donnés par le porteur du projet.
 * Jamais un abonnement Paddle récurrent classique : c'est CE code, et lui seul, qui décide de la
 * nouvelle échéance (voir `RenewSubscription`).
 */
it('anchors the new end date to the old one, never to the payment date, when paying before expiry', function () {
    // Fin le 18 janvier, payé le 15 janvier pour 1 mois -> nouvelle fin le 18 février, jamais le
    // 15 février : les 3 jours restants ne sont jamais perdus.
    $subscription = Subscription::factory()->create([
        'status' => SubscriptionStatus::Active,
        'plan' => SubscriptionPlan::Growth,
        'current_period_end' => Carbon::parse('2027-01-18 00:00:00'),
    ]);

    app(RenewSubscription::class)->handle($subscription, SubscriptionPlan::Growth, 1, Carbon::parse('2027-01-15 09:00:00'));

    expect($subscription->fresh()->current_period_end->toDateString())->toBe('2027-02-18')
        ->and($subscription->fresh()->status)->toBe(SubscriptionStatus::Active);
});

it('anchors to the payment date, never the old end date, when paying after expiry', function () {
    // Fin le 18 janvier, payé le 20 janvier pour 1 mois -> nouvelle fin le 20 février.
    $subscription = Subscription::factory()->create([
        'status' => SubscriptionStatus::PastDue,
        'plan' => SubscriptionPlan::Growth,
        'current_period_end' => Carbon::parse('2027-01-18 00:00:00'),
    ]);

    app(RenewSubscription::class)->handle($subscription, SubscriptionPlan::Growth, 1, Carbon::parse('2027-01-20 09:00:00'));

    expect($subscription->fresh()->current_period_end->toDateString())->toBe('2027-02-20')
        ->and($subscription->fresh()->status)->toBe(SubscriptionStatus::Active);
});

it('extends by the full chosen duration when paying in advance on the exact anchor day', function () {
    // Fin le 18 janvier, payé le 18 janvier pour 3 mois -> nouvelle fin le 18 avril.
    $subscription = Subscription::factory()->create([
        'status' => SubscriptionStatus::Active,
        'plan' => SubscriptionPlan::Growth,
        'current_period_end' => Carbon::parse('2027-01-18 08:00:00'),
    ]);

    app(RenewSubscription::class)->handle($subscription, SubscriptionPlan::Growth, 3, Carbon::parse('2027-01-18 08:00:00'));

    expect($subscription->fresh()->current_period_end->toDateString())->toBe('2027-04-18');
});

it('anchors to the trial end date, never the payment date, when paying during an active trial', function () {
    // "Ne perds jamais les jours restants" s'applique aussi pendant l'essai : payer avant la fin
    // de l'essai prolonge depuis la fin de l'essai, pas depuis la date de paiement.
    $subscription = Subscription::factory()->create([
        'status' => SubscriptionStatus::Trialing,
        'plan' => SubscriptionPlan::Starter,
        'current_period_end' => null,
        'trial_ends_at' => Carbon::parse('2027-01-18 00:00:00'),
    ]);

    app(RenewSubscription::class)->handle($subscription, SubscriptionPlan::Starter, 6, Carbon::parse('2027-01-10 00:00:00'));

    expect($subscription->fresh()->current_period_end->toDateString())->toBe('2027-07-18')
        ->and($subscription->fresh()->status)->toBe(SubscriptionStatus::Active);
});

it('anchors to the payment date for a first-ever payment with no prior period at all', function () {
    $subscription = Subscription::factory()->create([
        'status' => SubscriptionStatus::None,
        'plan' => SubscriptionPlan::Pro,
        'current_period_end' => null,
        'trial_ends_at' => null,
    ]);

    app(RenewSubscription::class)->handle($subscription, SubscriptionPlan::Pro, 1, Carbon::parse('2027-03-05 00:00:00'));

    expect($subscription->fresh()->current_period_end->toDateString())->toBe('2027-04-05');
});

it('reactivates a canceled subscription by renewing it, switching to the plan actually paid for', function () {
    $subscription = Subscription::factory()->create([
        'status' => SubscriptionStatus::Canceled,
        'plan' => SubscriptionPlan::Starter,
        'current_period_end' => Carbon::parse('2026-11-01 00:00:00'),
    ]);

    app(RenewSubscription::class)->handle($subscription, SubscriptionPlan::Pro, 3, Carbon::parse('2027-02-01 00:00:00'));

    $fresh = $subscription->fresh();

    expect($fresh->status)->toBe(SubscriptionStatus::Active)
        ->and($fresh->plan)->toBe(SubscriptionPlan::Pro)
        ->and($fresh->current_period_end->toDateString())->toBe('2027-05-01');
});

/**
 * Correction explicite (demande du porteur du projet, 2026-12-23) : "pas de bouton Renouveler qui
 * recommence à compter" — `current_period_start` doit refléter l'ANCRE réellement utilisée (voir
 * les tests ci-dessus), affichée sur /billing comme preuve que les jours restants ne sont jamais
 * perdus, jamais la date du nouveau paiement lui-même quand il intervient avant l'échéance.
 */
it('records current_period_start as the anchor actually used, not the payment date, when paying early', function () {
    $subscription = Subscription::factory()->create([
        'status' => SubscriptionStatus::Active,
        'plan' => SubscriptionPlan::Growth,
        'current_period_end' => Carbon::parse('2027-01-18 00:00:00'),
    ]);

    app(RenewSubscription::class)->handle($subscription, SubscriptionPlan::Growth, 1, Carbon::parse('2027-01-15 09:00:00'));

    $fresh = $subscription->fresh();
    expect($fresh->current_period_start->toDateString())->toBe('2027-01-18')
        ->and($fresh->current_period_end->toDateString())->toBe('2027-02-18');
});

it('rearms all 3 expiration reminder flags on every renewal, so the new period gets its own reminders', function () {
    $subscription = Subscription::factory()->create([
        'status' => SubscriptionStatus::Active,
        'plan' => SubscriptionPlan::Growth,
        'current_period_end' => Carbon::parse('2027-01-18 00:00:00'),
        'expiry_reminder_3d_sent_at' => Carbon::parse('2027-01-15 09:00:00'),
        'expiry_reminder_1d_sent_at' => Carbon::parse('2027-01-17 09:00:00'),
        'expiry_reminder_0d_sent_at' => Carbon::parse('2027-01-18 09:00:00'),
    ]);

    app(RenewSubscription::class)->handle($subscription, SubscriptionPlan::Growth, 1, Carbon::parse('2027-01-16 00:00:00'));

    $fresh = $subscription->fresh();
    expect($fresh->expiry_reminder_3d_sent_at)->toBeNull()
        ->and($fresh->expiry_reminder_1d_sent_at)->toBeNull()
        ->and($fresh->expiry_reminder_0d_sent_at)->toBeNull();
});
