<?php

use App\Models\Subscription;
use Illuminate\Support\Carbon;

/**
 * Correction explicite (demande du porteur du projet, 2026-12-23) : le signe doit être sans
 * ambiguïté (positif = jours restants, affiché sur /billing) — vérifié explicitement ici plutôt
 * que supposé depuis la convention de signe de `Carbon::diffInDays()`.
 */
afterEach(function () {
    Carbon::setTestNow();
});

it('returns a positive number of days when the period ends in the future', function () {
    Carbon::setTestNow(Carbon::parse('2027-01-10 12:00:00', 'UTC'));

    $subscription = Subscription::factory()->make(['current_period_end' => Carbon::parse('2027-01-13 18:00:00', 'UTC')]);

    expect($subscription->daysRemainingInPeriod())->toBe(3);
});

it('returns zero on the day the period ends', function () {
    Carbon::setTestNow(Carbon::parse('2027-01-13 08:00:00', 'UTC'));

    $subscription = Subscription::factory()->make(['current_period_end' => Carbon::parse('2027-01-13 18:00:00', 'UTC')]);

    expect($subscription->daysRemainingInPeriod())->toBe(0);
});

it('returns a negative number of days once the period has already passed', function () {
    Carbon::setTestNow(Carbon::parse('2027-01-16 12:00:00', 'UTC'));

    $subscription = Subscription::factory()->make(['current_period_end' => Carbon::parse('2027-01-13 18:00:00', 'UTC')]);

    expect($subscription->daysRemainingInPeriod())->toBe(-3);
});

it('returns null when there is no known period end', function () {
    $subscription = Subscription::factory()->make(['current_period_end' => null]);

    expect($subscription->daysRemainingInPeriod())->toBeNull();
});
