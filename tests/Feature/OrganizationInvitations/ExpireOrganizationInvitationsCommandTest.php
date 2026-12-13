<?php

use App\Enums\InvitationStatus;
use App\Models\Organization;
use App\Models\OrganizationInvitation;

it('marks only pending and overdue invitations as expired, across all organizations', function () {
    $organizationA = Organization::factory()->create();
    $organizationB = Organization::factory()->create();

    $overdueA = OrganizationInvitation::factory()->expired()->create(['organization_id' => $organizationA->id]);
    $overdueB = OrganizationInvitation::factory()->expired()->create(['organization_id' => $organizationB->id]);
    $stillPending = OrganizationInvitation::factory()->create([
        'organization_id' => $organizationA->id,
        'expires_at' => now()->addDay(),
    ]);
    $alreadyAccepted = OrganizationInvitation::factory()->accepted()->create([
        'organization_id' => $organizationA->id,
        'expires_at' => now()->subDay(),
    ]);
    $alreadyRevoked = OrganizationInvitation::factory()->revoked()->create([
        'organization_id' => $organizationA->id,
        'expires_at' => now()->subDay(),
    ]);

    $this->artisan('organizations:expire-invitations')->assertSuccessful();

    expect($overdueA->refresh()->status)->toBe(InvitationStatus::Expired)
        ->and($overdueB->refresh()->status)->toBe(InvitationStatus::Expired)
        ->and($stillPending->refresh()->status)->toBe(InvitationStatus::Pending)
        ->and($alreadyAccepted->refresh()->status)->toBe(InvitationStatus::Accepted)
        ->and($alreadyRevoked->refresh()->status)->toBe(InvitationStatus::Revoked);
});
