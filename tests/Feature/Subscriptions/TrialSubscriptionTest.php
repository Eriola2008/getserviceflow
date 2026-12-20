<?php

use App\Actions\Organizations\CreateOrganization;
use App\Enums\SubscriptionPlan;
use App\Enums\SubscriptionStatus;
use App\Models\Subscription;
use App\Models\User;

/**
 * Mission de finalisation, Partie 2.3 : toute organisation nouvellement créée reçoit
 * automatiquement un essai gratuit de 14 jours, niveau Growth, sans carte bancaire.
 */
it('starts a 14-day trialing subscription at growth level when an organization is created', function () {
    $user = User::factory()->create();

    $organization = app(CreateOrganization::class)->handle($user, [
        'name' => 'Acme Cleaning',
        'email' => 'owner@acme.test',
        'city' => 'Austin',
        'country_code' => 'US',
        'timezone' => 'America/Chicago',
    ]);

    $subscription = Subscription::where('organization_id', $organization->id)->firstOrFail();

    expect($subscription->status)->toBe(SubscriptionStatus::Trialing)
        ->and($subscription->trial_ends_at->isFuture())->toBeTrue()
        ->and($subscription->trial_ends_at->diffInDays(now()))->toBeLessThanOrEqual(SubscriptionPlan::TRIAL_DAYS)
        ->and($subscription->isTrialing())->toBeTrue()
        ->and($subscription->effectivePlan())->toBe(SubscriptionPlan::Growth)
        ->and($subscription->hasWriteAccess())->toBeTrue()
        ->and($subscription->employeeLimit())->toBe(SubscriptionPlan::Growth->employeeLimit())
        ->and($subscription->appointmentsPerMonthLimit())->toBe(SubscriptionPlan::Growth->appointmentsPerMonthLimit());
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
