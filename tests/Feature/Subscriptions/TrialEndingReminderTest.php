<?php

use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\Subscription;
use App\Models\User;
use App\Notifications\TrialEndingReminderNotification;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Notification;

/**
 * Mission de finalisation : rappel à 9h heure LOCALE de l'organisation, la veille (jour 13) de la
 * fin de l'essai gratuit. Le temps est figé (`Carbon::setTestNow`) pour rendre le créneau de 9h
 * déterministe — sans ça, ce test serait dépendant de l'heure réelle d'exécution de la suite.
 */
afterEach(function () {
    Carbon::setTestNow();
});

it('emails the owner at 9am local time the day before the trial ends, exactly once', function () {
    Notification::fake();

    // Organisation en UTC (défaut de factory) : "heure locale" = UTC ici.
    Carbon::setTestNow(Carbon::parse('2027-03-10 09:00:00', 'UTC'));

    $organization = Organization::factory()->create(['timezone' => 'UTC']);
    $owner = User::factory()->create(['email' => 'owner@example.test']);
    OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
    ]);

    Subscription::factory()->trialing()->create([
        'organization_id' => $organization->id,
        'trial_ends_at' => Carbon::parse('2027-03-11 18:00:00', 'UTC'),
    ]);

    $this->artisan('subscriptions:send-trial-reminders')->assertSuccessful();

    Notification::assertSentOnDemand(
        TrialEndingReminderNotification::class,
        fn ($notification, $channels, $notifiable) => $notifiable->routes['mail'] === 'owner@example.test',
    );

    $this->artisan('subscriptions:send-trial-reminders')->assertSuccessful();

    Notification::assertSentOnDemandTimes(TrialEndingReminderNotification::class, 1);
});

it('does not email before 9am local time, even on the correct day', function () {
    Notification::fake();

    Carbon::setTestNow(Carbon::parse('2027-03-10 08:00:00', 'UTC'));

    $organization = Organization::factory()->create(['timezone' => 'UTC']);
    OrganizationMember::factory()->owner()->create(['organization_id' => $organization->id]);

    Subscription::factory()->trialing()->create([
        'organization_id' => $organization->id,
        'trial_ends_at' => Carbon::parse('2027-03-11 18:00:00', 'UTC'),
    ]);

    $this->artisan('subscriptions:send-trial-reminders')->assertSuccessful();

    Notification::assertNothingSent();
});

it('uses each organization own timezone, never the server clock', function () {
    Notification::fake();

    // 9h à Lagos (Africa/Lagos, UTC+1, sans heure d'été) correspond à 8h UTC.
    Carbon::setTestNow(Carbon::parse('2027-03-10 08:00:00', 'UTC'));

    $organization = Organization::factory()->create(['timezone' => 'Africa/Lagos']);
    $owner = User::factory()->create(['email' => 'lagos-owner@example.test']);
    OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
    ]);

    Subscription::factory()->trialing()->create([
        'organization_id' => $organization->id,
        'trial_ends_at' => Carbon::parse('2027-03-11 18:00:00', 'UTC'),
    ]);

    $this->artisan('subscriptions:send-trial-reminders')->assertSuccessful();

    Notification::assertSentOnDemand(
        TrialEndingReminderNotification::class,
        fn ($notification, $channels, $notifiable) => $notifiable->routes['mail'] === 'lagos-owner@example.test',
    );
});

it('does not email organizations whose trial ends in more than a day', function () {
    Notification::fake();

    Carbon::setTestNow(Carbon::parse('2027-03-10 09:00:00', 'UTC'));

    $organization = Organization::factory()->create(['timezone' => 'UTC']);
    $owner = User::factory()->create();
    OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
    ]);

    Subscription::factory()->trialing()->create([
        'organization_id' => $organization->id,
        'trial_ends_at' => Carbon::parse('2027-03-15 18:00:00', 'UTC'),
    ]);

    $this->artisan('subscriptions:send-trial-reminders')->assertSuccessful();

    Notification::assertNothingSent();
});
