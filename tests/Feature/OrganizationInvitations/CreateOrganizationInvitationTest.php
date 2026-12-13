<?php

use App\Actions\OrganizationInvitations\CreateOrganizationInvitation;
use App\Enums\InvitationStatus;
use App\Enums\OrganizationRole;
use App\Exceptions\OrganizationInvitations\PendingInvitationAlreadyExistsException;
use App\Models\ActivityLog;
use App\Models\Organization;
use App\Models\OrganizationInvitation;
use App\Models\User;
use App\Notifications\OrganizationInvitationNotification;
use App\Support\TenantContext;
use Illuminate\Support\Facades\Notification;

beforeEach(function () {
    $this->organization = Organization::factory()->create();
    $this->invitedBy = User::factory()->create();

    app(TenantContext::class)->setOrganization($this->organization->id);
});

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('creates a pending invitation with a hashed token and notifies the invitee by e-mail', function () {
    Notification::fake();

    $invitation = app(CreateOrganizationInvitation::class)->handle(
        $this->organization,
        $this->invitedBy,
        'Invitee@Example.com',
        OrganizationRole::Manager,
    );

    expect($invitation->email)->toBe('invitee@example.com')
        ->and($invitation->status)->toBe(InvitationStatus::Pending)
        ->and($invitation->role)->toBe(OrganizationRole::Manager)
        ->and($invitation->token_hash)->not->toBeEmpty()
        ->and(strlen($invitation->token_hash))->toBe(64);

    Notification::assertSentOnDemand(
        OrganizationInvitationNotification::class,
        fn ($notification, $channels, $notifiable) => ($notifiable->routes['mail'] ?? null) === 'invitee@example.com'
    );

    expect(ActivityLog::where('action', 'invitation.created')->where('subject_id', $invitation->id)->exists())->toBeTrue();
});

it('never allows an invitation to attribute the owner role', function () {
    app(CreateOrganizationInvitation::class)->handle(
        $this->organization,
        $this->invitedBy,
        'someone@example.com',
        OrganizationRole::Owner,
    );
})->throws(InvalidArgumentException::class);

it('refuses a second pending invitation for the same e-mail in the same organization', function () {
    OrganizationInvitation::factory()->create([
        'organization_id' => $this->organization->id,
        'email' => 'duplicate@example.com',
        'status' => InvitationStatus::Pending,
    ]);

    app(CreateOrganizationInvitation::class)->handle(
        $this->organization,
        $this->invitedBy,
        'Duplicate@Example.com',
        OrganizationRole::Employee,
    );
})->throws(PendingInvitationAlreadyExistsException::class);

it('allows a new invitation once a previous one for the same e-mail is no longer pending', function () {
    Notification::fake();

    OrganizationInvitation::factory()->revoked()->create([
        'organization_id' => $this->organization->id,
        'email' => 'again@example.com',
    ]);

    $invitation = app(CreateOrganizationInvitation::class)->handle(
        $this->organization,
        $this->invitedBy,
        'again@example.com',
        OrganizationRole::Employee,
    );

    expect($invitation->status)->toBe(InvitationStatus::Pending);
});
