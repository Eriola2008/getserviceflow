<?php

use App\Actions\OrganizationInvitations\AcceptOrganizationInvitation;
use App\Enums\InvitationStatus;
use App\Enums\OrganizationRole;
use App\Exceptions\OrganizationInvitations\AlreadyOrganizationMemberException;
use App\Exceptions\OrganizationInvitations\InvalidInvitationException;
use App\Exceptions\OrganizationInvitations\InvitationEmailMismatchException;
use App\Models\ActivityLog;
use App\Models\Organization;
use App\Models\OrganizationInvitation;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Support\TenantContext;

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('accepts an invitation for an existing user and creates an active membership with the invited role', function () {
    $organization = Organization::factory()->create();
    $user = User::factory()->create(['email' => 'existing@example.com']);

    $invitation = OrganizationInvitation::factory()
        ->manager()
        ->withPlainToken('plain-token-existing')
        ->create([
            'organization_id' => $organization->id,
            'email' => 'existing@example.com',
        ]);

    $member = app(AcceptOrganizationInvitation::class)->forExistingUser('plain-token-existing', $user);

    expect($member->organization_id)->toBe($organization->id)
        ->and($member->user_id)->toBe($user->id)
        ->and($member->role)->toBe(OrganizationRole::Manager)
        ->and($member->status)->toBe('active');

    expect($invitation->refresh()->status)->toBe(InvitationStatus::Accepted)
        ->and($invitation->accepted_by)->toBe($user->id);

    expect(ActivityLog::where('action', 'invitation.accepted')->where('subject_id', $invitation->id)->exists())->toBeTrue();
});

it('rejects acceptance when the authenticated user e-mail does not match the invitation', function () {
    $organization = Organization::factory()->create();
    $user = User::factory()->create(['email' => 'someone-else@example.com']);

    OrganizationInvitation::factory()
        ->withPlainToken('mismatch-token')
        ->create([
            'organization_id' => $organization->id,
            'email' => 'invited@example.com',
        ]);

    app(AcceptOrganizationInvitation::class)->forExistingUser('mismatch-token', $user);
})->throws(InvitationEmailMismatchException::class);

it('rejects acceptance when the user is already a member of the organization', function () {
    $organization = Organization::factory()->create();
    $user = User::factory()->create(['email' => 'already@example.com']);

    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $user->id,
    ]);

    OrganizationInvitation::factory()
        ->withPlainToken('already-member-token')
        ->create([
            'organization_id' => $organization->id,
            'email' => 'already@example.com',
        ]);

    app(AcceptOrganizationInvitation::class)->forExistingUser('already-member-token', $user);
})->throws(AlreadyOrganizationMemberException::class);

it('rejects an unknown, expired, revoked or already accepted token', function (string $invalidTokenCase) {
    $organization = Organization::factory()->create();
    $user = User::factory()->create(['email' => 'target@example.com']);

    match ($invalidTokenCase) {
        'unknown' => null,
        'expired' => OrganizationInvitation::factory()->expired()->withPlainToken('case-token')->create([
            'organization_id' => $organization->id,
            'email' => 'target@example.com',
        ]),
        'revoked' => OrganizationInvitation::factory()->revoked()->withPlainToken('case-token')->create([
            'organization_id' => $organization->id,
            'email' => 'target@example.com',
        ]),
        'accepted' => OrganizationInvitation::factory()->accepted()->withPlainToken('case-token')->create([
            'organization_id' => $organization->id,
            'email' => 'target@example.com',
        ]),
    };

    app(AcceptOrganizationInvitation::class)->forExistingUser('case-token', $user);
})->with([
    'unknown token' => ['unknown'],
    'expired invitation' => ['expired'],
    'revoked invitation' => ['revoked'],
    'already accepted invitation' => ['accepted'],
])->throws(InvalidInvitationException::class);

it('creates a new user with the invitation e-mail when accepting without an existing account', function () {
    $organization = Organization::factory()->create();

    $invitation = OrganizationInvitation::factory()
        ->withPlainToken('new-user-token')
        ->create([
            'organization_id' => $organization->id,
            'email' => 'brand-new@example.com',
        ]);

    $result = app(AcceptOrganizationInvitation::class)->forNewUser('new-user-token', [
        'name' => 'Brand New',
        'password' => 'correct-horse-battery-staple',
    ]);

    expect($result['user']->email)->toBe('brand-new@example.com')
        ->and($result['member']->organization_id)->toBe($organization->id)
        ->and($result['member']->role)->toBe($invitation->role);

    // L'e-mail soumis par le formulaire (s'il y en avait un) ne doit jamais pouvoir usurper
    // celui de l'invitation.
    expect(User::where('email', 'brand-new@example.com')->count())->toBe(1);
});
