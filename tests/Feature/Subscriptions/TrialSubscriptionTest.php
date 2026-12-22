<?php

use App\Actions\Organizations\CreateOrganization;
use App\Actions\Organizations\StartOrganizationSubscription;
use App\Enums\SubscriptionPlan;
use App\Enums\SubscriptionStatus;
use App\Models\Organization;
use App\Models\Subscription;
use App\Models\TrialConsumption;
use App\Models\User;

/**
 * Correction explicite (audit permissions, Partie 2.1) : `CreateOrganization` ne crée plus
 * d'abonnement elle-même — l'organisation reste sans aucune ligne `Subscription` tant que l'owner
 * n'a pas choisi sa formule via `StartOrganizationSubscription` (voir
 * `SubscriptionPlanSelectionController`), étape désormais obligatoire du parcours d'inscription.
 */
it('creates an organization with no subscription at all until a plan is chosen', function () {
    $user = User::factory()->create();

    $organization = app(CreateOrganization::class)->handle($user, [
        'name' => 'Acme Cleaning',
        'email' => 'owner@acme.test',
        'city' => 'Austin',
        'country_code' => 'US',
        'timezone' => 'America/Chicago',
    ]);

    expect(Subscription::where('organization_id', $organization->id)->exists())->toBeFalse();
});

it('starts a 14-day trialing subscription on the chosen plan for a first-time owner', function () {
    $user = User::factory()->create();
    $organization = Organization::factory()->create();

    $subscription = app(StartOrganizationSubscription::class)->handle($organization, $user, SubscriptionPlan::Starter);

    expect($subscription->status)->toBe(SubscriptionStatus::Trialing)
        ->and($subscription->plan)->toBe(SubscriptionPlan::Starter)
        ->and($subscription->trial_ends_at->isFuture())->toBeTrue()
        ->and($subscription->trial_ends_at->diffInDays(now()))->toBeLessThanOrEqual(SubscriptionPlan::TRIAL_DAYS)
        ->and($subscription->isTrialing())->toBeTrue()
        // Correction explicite, Partie 2.1 : l'essai porte sur la formule choisie (Starter), plus
        // jamais systématiquement Growth.
        ->and($subscription->effectivePlan())->toBe(SubscriptionPlan::Starter)
        ->and($subscription->hasWriteAccess())->toBeTrue()
        ->and($subscription->employeeLimit())->toBe(SubscriptionPlan::Starter->employeeLimit())
        ->and($subscription->appointmentsPerMonthLimit())->toBe(SubscriptionPlan::Starter->appointmentsPerMonthLimit());

    expect(TrialConsumption::where('user_id', $user->id)->exists())->toBeTrue();
});

it('never grants a second trial to the same person on a new organization, even on a different plan', function () {
    $user = User::factory()->create();
    $firstOrganization = Organization::factory()->create();
    $secondOrganization = Organization::factory()->create();

    app(StartOrganizationSubscription::class)->handle($firstOrganization, $user, SubscriptionPlan::Growth);
    $secondSubscription = app(StartOrganizationSubscription::class)->handle($secondOrganization, $user, SubscriptionPlan::Pro);

    expect($secondSubscription->status)->toBe(SubscriptionStatus::None)
        ->and($secondSubscription->trial_ends_at)->toBeNull()
        ->and($secondSubscription->plan)->toBe(SubscriptionPlan::Pro)
        ->and($secondSubscription->hasWriteAccess())->toBeFalse()
        ->and(TrialConsumption::where('user_id', $user->id)->count())->toBe(1);
});

it('never grants a trial to a re-registered account sharing the email of a person who already consumed one', function () {
    $originalUser = User::factory()->create(['email' => 'owner@acme.test']);
    app(StartOrganizationSubscription::class)->handle(Organization::factory()->create(), $originalUser, SubscriptionPlan::Growth);

    // Compte supprimé (la ligne `trial_consumptions` survit, `user_id` passe à `null`) puis
    // réinscrit avec le même e-mail, sous un nouvel identifiant `User` — seul l'e-mail permet
    // encore de bloquer ce contournement.
    $originalUser->delete();
    $reRegisteredUser = User::factory()->create(['email' => 'owner@acme.test']);

    $subscription = app(StartOrganizationSubscription::class)->handle(Organization::factory()->create(), $reRegisteredUser, SubscriptionPlan::Growth);

    expect($subscription->status)->toBe(SubscriptionStatus::None)
        ->and($subscription->hasWriteAccess())->toBeFalse();
});

it('treats a trial past its end date as expired with no write access', function () {
    $subscription = Subscription::factory()->trialExpired()->create();

    expect($subscription->isTrialing())->toBeFalse()
        ->and($subscription->isTrialExpired())->toBeTrue()
        ->and($subscription->effectivePlan())->toBeNull()
        ->and($subscription->hasWriteAccess())->toBeFalse();
});

it('grants write access and the chosen plan limits once a subscription is actually active', function () {
    $subscription = Subscription::factory()->active(SubscriptionPlan::Starter)->create();

    expect($subscription->hasWriteAccess())->toBeTrue()
        ->and($subscription->effectivePlan())->toBe(SubscriptionPlan::Starter)
        ->and($subscription->employeeLimit())->toBe(2)
        ->and($subscription->appointmentsPerMonthLimit())->toBe(30);
});
