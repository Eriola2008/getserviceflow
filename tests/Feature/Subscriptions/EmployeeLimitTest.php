<?php

use App\Enums\SubscriptionPlan;
use App\Models\Organization;
use App\Models\OrganizationInvitation;
use App\Models\OrganizationMember;
use App\Models\Subscription;
use App\Models\User;

/**
 * Mission de finalisation, Partie 2.4 : limite d'employés du plan STARTER (2 maximum) appliquée
 * côté serveur sur la création d'invitation — jamais seulement masquée côté React.
 */
function makeOwnerOnStarterPlan(): array
{
    $organization = Organization::factory()->create();
    $owner = User::factory()->create(['email_verified_at' => now()]);

    OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
    ]);

    Subscription::factory()->active(SubscriptionPlan::Starter)->create(['organization_id' => $organization->id]);

    return [$organization, $owner];
}

it('allows inviting up to the starter plan employee limit', function () {
    [, $owner] = makeOwnerOnStarterPlan();

    // Limite Starter = 2 ; le owner compte déjà comme 1 membre actif, donc une seule invitation
    // supplémentaire doit rester possible avant blocage.
    $this->actingAs($owner)
        ->post(route('organization-invitations.store'), ['email' => 'first@example.test', 'role' => 'employee'])
        ->assertSessionHasNoErrors();

    expect(OrganizationInvitation::where('email', 'first@example.test')->exists())->toBeTrue();
});

it('blocks inviting beyond the starter plan employee limit with a clear upgrade message', function () {
    [$organization, $owner] = makeOwnerOnStarterPlan();

    $this->actingAs($owner)->post(route('organization-invitations.store'), [
        'email' => 'first@example.test',
        'role' => 'employee',
    ])->assertSessionHasNoErrors();

    $response = $this->actingAs($owner)->post(route('organization-invitations.store'), [
        'email' => 'second@example.test',
        'role' => 'employee',
    ]);

    $response->assertSessionHasErrors('email');
    expect(session('errors')->get('email')[0])->toContain('Starter')->toContain('2 employees');

    expect(OrganizationInvitation::where('email', 'second@example.test')->exists())->toBeFalse();
});

it('does not block invitations once the organization upgrades to growth', function () {
    [$organization, $owner] = makeOwnerOnStarterPlan();

    $this->actingAs($owner)->post(route('organization-invitations.store'), [
        'email' => 'first@example.test',
        'role' => 'employee',
    ])->assertSessionHasNoErrors();

    Subscription::where('organization_id', $organization->id)->update(['plan' => SubscriptionPlan::Growth]);

    $this->actingAs($owner)
        ->post(route('organization-invitations.store'), ['email' => 'second@example.test', 'role' => 'employee'])
        ->assertSessionHasNoErrors();
});
