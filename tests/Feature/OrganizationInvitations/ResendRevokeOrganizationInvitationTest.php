<?php

use App\Actions\OrganizationInvitations\ResendOrganizationInvitation;
use App\Actions\OrganizationInvitations\RevokeOrganizationInvitation;
use App\Enums\InvitationStatus;
use App\Models\ActivityLog;
use App\Models\Organization;
use App\Models\OrganizationInvitation;
use App\Models\User;
use App\Notifications\OrganizationInvitationNotification;
use App\Support\TenantContext;
use Illuminate\Support\Facades\Notification;

beforeEach(function () {
    $this->organization = Organization::factory()->create();
    $this->actor = User::factory()->create();

    app(TenantContext::class)->setOrganization($this->organization->id);
});

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('resend issues a new token, resets expiry and status, and notifies again', function () {
    Notification::fake();

    $invitation = OrganizationInvitation::factory()->accepted()->create([
        'organization_id' => $this->organization->id,
        'email' => 'resend@example.com',
        'token_hash' => $originalHash = hash('sha256', 'original-token'),
    ]);

    $updated = app(ResendOrganizationInvitation::class)->handle($invitation, $this->actor);

    expect($updated->status)->toBe(InvitationStatus::Pending)
        ->and($updated->token_hash)->not->toBe($originalHash)
        ->and($updated->accepted_at)->toBeNull()
        ->and($updated->accepted_by)->toBeNull();

    Notification::assertSentOnDemand(
        OrganizationInvitationNotification::class,
        fn ($notification, $channels, $notifiable) => ($notifiable->routes['mail'] ?? null) === 'resend@example.com'
    );

    expect(ActivityLog::where('action', 'invitation.resent')->where('subject_id', $invitation->id)->exists())->toBeTrue();
});

it('revoke marks the invitation as revoked and logs the action', function () {
    $invitation = OrganizationInvitation::factory()->create([
        'organization_id' => $this->organization->id,
    ]);

    $updated = app(RevokeOrganizationInvitation::class)->handle($invitation, $this->actor);

    expect($updated->status)->toBe(InvitationStatus::Revoked)
        ->and(ActivityLog::where('action', 'invitation.revoked')->where('subject_id', $invitation->id)->exists())->toBeTrue();
});
