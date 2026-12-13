<?php

use App\Enums\InvitationStatus;
use App\Enums\OrganizationRole;
use App\Models\Organization;
use App\Models\OrganizationInvitation;
use App\Models\OrganizationMember;
use App\Models\User;
use Illuminate\Support\Facades\Notification;

function organizationMemberUser(Organization $organization, OrganizationRole $role): User
{
    $user = User::factory()->create(['email_verified_at' => now()]);

    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $user->id,
        'role' => $role,
        'status' => 'active',
    ]);

    return $user;
}

beforeEach(function () {
    $this->organization = Organization::factory()->create();
    $this->owner = organizationMemberUser($this->organization, OrganizationRole::Owner);
    $this->employee = organizationMemberUser($this->organization, OrganizationRole::Employee);
});

it('allows an owner to create an invitation through the HTTP endpoint', function () {
    Notification::fake();

    $response = $this->actingAs($this->owner)->post(route('organization-invitations.store'), [
        'email' => 'new-collaborator@example.com',
        'role' => OrganizationRole::Manager->value,
    ]);

    $response->assertRedirect();

    expect(OrganizationInvitation::where('email', 'new-collaborator@example.com')->exists())->toBeTrue();
});

it('rejects an attempt to invite with the owner role at the validation layer', function () {
    $response = $this->actingAs($this->owner)->post(route('organization-invitations.store'), [
        'email' => 'nope@example.com',
        'role' => OrganizationRole::Owner->value,
    ]);

    $response->assertSessionHasErrors('role');
});

it('forbids an employee from creating an invitation', function () {
    $response = $this->actingAs($this->employee)->post(route('organization-invitations.store'), [
        'email' => 'nope@example.com',
        'role' => OrganizationRole::Employee->value,
    ]);

    $response->assertForbidden();
});

it('allows an owner to resend and revoke an invitation of their own organization', function () {
    Notification::fake();

    $invitation = OrganizationInvitation::factory()->create(['organization_id' => $this->organization->id]);

    $this->actingAs($this->owner)
        ->post(route('organization-invitations.resend', $invitation))
        ->assertRedirect();

    $this->actingAs($this->owner)
        ->delete(route('organization-invitations.destroy', $invitation))
        ->assertRedirect();

    expect($invitation->refresh()->status)->toBe(InvitationStatus::Revoked);
});

it('cannot find or manage an invitation that belongs to a different organization', function () {
    $otherOrganization = Organization::factory()->create();
    $invitation = OrganizationInvitation::factory()->create(['organization_id' => $otherOrganization->id]);

    // Le Global Scope de BelongsToOrganization rend la ligne invisible avant même que la Policy
    // ne soit évaluée : 404, pas 403 (même comportement que OrganizationIsolationTest).
    $this->actingAs($this->owner)
        ->delete(route('organization-invitations.destroy', $invitation))
        ->assertNotFound();
});
