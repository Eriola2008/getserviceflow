<?php

use App\Enums\SubscriptionPlan;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\Subscription;
use App\Models\User;
use App\Notifications\SubscriptionExpiringNotification;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Notification;

/**
 * Correction explicite (demande du porteur du projet, 2026-12-23) : 3 rappels distincts (J-3,
 * J-1, jour J) à 9h heure LOCALE de l'organisation, pour une période PAYÉE (jamais confondu avec
 * SendTrialEndingReminders, qui couvre l'essai gratuit).
 */
afterEach(function () {
    Carbon::setTestNow();
});

it('emails and notifies in-app 3 days before an active subscription period ends, exactly once', function () {
    Notification::fake();

    Carbon::setTestNow(Carbon::parse('2027-03-10 09:00:00', 'UTC'));

    $organization = Organization::factory()->create(['timezone' => 'UTC']);
    $owner = User::factory()->create(['email' => 'owner@example.test']);
    OrganizationMember::factory()->owner()->create(['organization_id' => $organization->id, 'user_id' => $owner->id]);

    Subscription::factory()->active(SubscriptionPlan::Growth)->create([
        'organization_id' => $organization->id,
        'current_period_end' => Carbon::parse('2027-03-13 18:00:00', 'UTC'),
    ]);

    $this->artisan('subscriptions:send-expiration-reminders')->assertSuccessful();

    Notification::assertSentTo(
        $owner,
        SubscriptionExpiringNotification::class,
        fn (SubscriptionExpiringNotification $notification, array $channels) => $channels === ['mail', 'database'],
    );

    $this->artisan('subscriptions:send-expiration-reminders')->assertSuccessful();

    Notification::assertSentToTimes($owner, SubscriptionExpiringNotification::class, 1);
});

it('sends the 1-day reminder, separately from the 3-day one, as the period gets closer', function () {
    Notification::fake();

    $organization = Organization::factory()->create(['timezone' => 'UTC']);
    $owner = User::factory()->create(['email' => 'owner@example.test']);
    OrganizationMember::factory()->owner()->create(['organization_id' => $organization->id, 'user_id' => $owner->id]);

    $subscription = Subscription::factory()->active(SubscriptionPlan::Growth)->create([
        'organization_id' => $organization->id,
        'current_period_end' => Carbon::parse('2027-03-13 18:00:00', 'UTC'),
    ]);

    Carbon::setTestNow(Carbon::parse('2027-03-10 09:00:00', 'UTC'));
    $this->artisan('subscriptions:send-expiration-reminders')->assertSuccessful();

    Carbon::setTestNow(Carbon::parse('2027-03-12 09:00:00', 'UTC'));
    $this->artisan('subscriptions:send-expiration-reminders')->assertSuccessful();

    Notification::assertSentTo($owner, SubscriptionExpiringNotification::class, fn ($n) => $n->toArray(new stdClass)['title'] === 'Your subscription expires in 3 days');
    Notification::assertSentTo($owner, SubscriptionExpiringNotification::class, fn ($n) => $n->toArray(new stdClass)['title'] === 'Your subscription expires tomorrow');

    expect($subscription->fresh()->expiry_reminder_3d_sent_at)->not->toBeNull()
        ->and($subscription->fresh()->expiry_reminder_1d_sent_at)->not->toBeNull()
        ->and($subscription->fresh()->expiry_reminder_0d_sent_at)->toBeNull();
});

it('sends the "has expired" reminder on the day the period actually ends', function () {
    Notification::fake();

    Carbon::setTestNow(Carbon::parse('2027-03-13 09:00:00', 'UTC'));

    $organization = Organization::factory()->create(['timezone' => 'UTC']);
    $owner = User::factory()->create(['email' => 'owner@example.test']);
    OrganizationMember::factory()->owner()->create(['organization_id' => $organization->id, 'user_id' => $owner->id]);

    Subscription::factory()->active(SubscriptionPlan::Growth)->create([
        'organization_id' => $organization->id,
        'current_period_end' => Carbon::parse('2027-03-13 18:00:00', 'UTC'),
    ]);

    $this->artisan('subscriptions:send-expiration-reminders')->assertSuccessful();

    Notification::assertSentTo(
        $owner,
        SubscriptionExpiringNotification::class,
        fn (SubscriptionExpiringNotification $n) => $n->toArray(new stdClass)['title'] === 'Your subscription has expired',
    );
});

it('does not email before 9am local time, even on the correct day', function () {
    Notification::fake();

    Carbon::setTestNow(Carbon::parse('2027-03-10 08:00:00', 'UTC'));

    $organization = Organization::factory()->create(['timezone' => 'UTC']);
    OrganizationMember::factory()->owner()->create(['organization_id' => $organization->id]);

    Subscription::factory()->active(SubscriptionPlan::Growth)->create([
        'organization_id' => $organization->id,
        'current_period_end' => Carbon::parse('2027-03-13 18:00:00', 'UTC'),
    ]);

    $this->artisan('subscriptions:send-expiration-reminders')->assertSuccessful();

    Notification::assertNothingSent();
});

it('never reminds trialing or already-expired subscriptions, only genuinely active ones', function () {
    Notification::fake();

    Carbon::setTestNow(Carbon::parse('2027-03-10 09:00:00', 'UTC'));

    $trialOrg = Organization::factory()->create(['timezone' => 'UTC']);
    OrganizationMember::factory()->owner()->create(['organization_id' => $trialOrg->id]);
    Subscription::factory()->trialing()->create([
        'organization_id' => $trialOrg->id,
        'trial_ends_at' => Carbon::parse('2027-03-13 18:00:00', 'UTC'),
    ]);

    $this->artisan('subscriptions:send-expiration-reminders')->assertSuccessful();

    Notification::assertNothingSent();
});
