<?php

use App\Models\User;
use App\Notifications\WelcomeNotification;

/**
 * Cloche de notifications (mission notifications) : endpoints JSON, toujours scopés à l'utilisateur
 * courant — jamais une notification d'un autre utilisateur accessible par ID deviné.
 */
it('lists only the current user own notifications with an unread count', function () {
    $user = User::factory()->create(['email_verified_at' => now()]);
    $other = User::factory()->create(['email_verified_at' => now()]);

    $user->notify(new WelcomeNotification);
    $other->notify(new WelcomeNotification);

    $response = $this->actingAs($user)->getJson(route('notifications.index'));

    $response->assertOk();
    expect($response->json('notifications'))->toHaveCount(1)
        ->and($response->json('unread_count'))->toBe(1)
        ->and($response->json('notifications.0.title'))->toBe('Bienvenue sur ServiceFlow');
});

it('marks a notification as read, only for the owning user', function () {
    $user = User::factory()->create(['email_verified_at' => now()]);
    $other = User::factory()->create(['email_verified_at' => now()]);

    $user->notify(new WelcomeNotification);
    $notificationId = $user->notifications()->first()->id;

    // L'autre utilisateur ne doit jamais pouvoir marquer comme lue une notification qui n'est
    // pas la sienne, même en devinant l'ID.
    $this->actingAs($other)->postJson(route('notifications.read', $notificationId))->assertOk();
    expect($user->fresh()->unreadNotifications()->count())->toBe(1);

    $this->actingAs($user)->postJson(route('notifications.read', $notificationId))->assertOk();
    expect($user->fresh()->unreadNotifications()->count())->toBe(0);
});

it('marks all of the current user notifications as read at once', function () {
    $user = User::factory()->create(['email_verified_at' => now()]);
    $user->notify(new WelcomeNotification);
    $user->notify(new WelcomeNotification);

    $response = $this->actingAs($user)->postJson(route('notifications.read-all'));

    $response->assertOk()->assertJson(['unread_count' => 0]);
    expect($user->fresh()->unreadNotifications()->count())->toBe(0);
});
