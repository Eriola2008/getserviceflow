<?php

use App\Enums\OrganizationRole;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Notifications\TestEmailNotification;
use Illuminate\Support\Facades\Notification;

/**
 * Même restriction que `BillingController` (`Gate::allows('manage-organization')`, owner
 * uniquement) — la page Email test ne doit jamais être accessible à un manager/employee, ni
 * seulement masquée côté navigation.
 */
function makeCollaboratorForMailTest(OrganizationRole $role): array
{
    $organization = Organization::factory()->create();
    $user = User::factory()->create(['email_verified_at' => now()]);

    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $user->id,
        'role' => $role,
        'status' => 'active',
    ]);

    return [$organization, $user];
}

it('shows the mail test page to the owner with the active mailer, never credentials', function () {
    config(['mail.default' => 'smtp', 'mail.mailers.smtp.host' => 'smtp.example.test']);
    [, $owner] = makeCollaboratorForMailTest(OrganizationRole::Owner);

    $response = $this->actingAs($owner)->get(route('settings.mail-test.edit'));

    $response->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('settings/mail-test')
            ->where('mailer', 'smtp')
            ->where('host', 'smtp.example.test')
        );

    $response->assertDontSee('MAIL_PASSWORD', false);
});

it('forbids a manager or employee from viewing or using the mail test page', function () {
    [, $manager] = makeCollaboratorForMailTest(OrganizationRole::Manager);
    [, $employee] = makeCollaboratorForMailTest(OrganizationRole::Employee);

    foreach ([$manager, $employee] as $user) {
        $this->actingAs($user)->get(route('settings.mail-test.edit'))->assertForbidden();
        $this->actingAs($user)->post(route('settings.mail-test.send'), ['email' => 'someone@example.test'])->assertForbidden();
    }
});

it('dispatches a real test notification to the given address when the owner submits the form', function () {
    Notification::fake();
    [, $owner] = makeCollaboratorForMailTest(OrganizationRole::Owner);

    $this->actingAs($owner)
        ->post(route('settings.mail-test.send'), ['email' => 'destination@example.test'])
        ->assertSessionHasNoErrors();

    Notification::assertSentOnDemand(
        TestEmailNotification::class,
        fn (TestEmailNotification $notification, array $channels, object $notifiable) => $notifiable->routes['mail'] === 'destination@example.test',
    );
});

it('rejects an invalid email address before attempting to send', function () {
    [, $owner] = makeCollaboratorForMailTest(OrganizationRole::Owner);

    $this->actingAs($owner)
        ->post(route('settings.mail-test.send'), ['email' => 'not-an-email'])
        ->assertSessionHasErrors('email');
});
