<?php

use App\Enums\SubscriptionPlan;
use App\Exceptions\Subscriptions\EmployeeLimitExceededException;
use App\Models\Organization;
use App\Models\OrganizationInvitation;
use App\Models\OrganizationMember;
use App\Models\Subscription;
use App\Models\User;
use App\Support\SubscriptionLimits;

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

it('names the next plan and its price in the limit message, never a generic "upgrade your plan"', function () {
    expect((new EmployeeLimitExceededException(SubscriptionPlan::Starter, 2))->getMessage())
        ->toContain('Starter')->toContain('2 employees')
        ->toContain('Growth')->toContain('$9.99')->toContain('10 employees');

    expect((new EmployeeLimitExceededException(SubscriptionPlan::Growth, 10))->getMessage())
        ->toContain('Growth')->toContain('10 employees')
        ->toContain('Pro')->toContain('$19.99');
});

it('blocks reactivating a suspended member beyond the current plan employee limit, with the same upgrade message', function () {
    [$organization, $owner] = makeOwnerOnStarterPlan();

    // Starter = 2 au total ; owner + 1 employé actif = déjà à la limite.
    OrganizationMember::factory()->employee()->create([
        'organization_id' => $organization->id,
        'user_id' => User::factory()->create()->id,
    ]);
    $suspendedEmployee = OrganizationMember::factory()->employee()->suspended()->create([
        'organization_id' => $organization->id,
        'user_id' => User::factory()->create()->id,
    ]);

    $response = $this->actingAs($owner)->post(route('organization-members.reactivate', $suspendedEmployee));

    $response->assertSessionHasErrors('status');
    expect(session('errors')->get('status')[0])->toContain('Starter')->toContain('Growth');
    expect($suspendedEmployee->fresh()->status)->toBe('suspended');
});

it('counts employeesUsed() as active members plus pending invitations, the exact figure the Dashboard and Team page display', function () {
    [$organization, $owner] = makeOwnerOnStarterPlan();

    expect(app(SubscriptionLimits::class)->employeesUsed($organization))->toBe(1);

    $this->actingAs($owner)->post(route('organization-invitations.store'), [
        'email' => 'pending@example.test',
        'role' => 'employee',
    ])->assertSessionHasNoErrors();

    expect(app(SubscriptionLimits::class)->employeesUsed($organization))->toBe(2);
});

it('allows reactivating a suspended member once there is room under the plan limit', function () {
    [$organization, $owner] = makeOwnerOnStarterPlan();

    $suspendedEmployee = OrganizationMember::factory()->employee()->suspended()->create([
        'organization_id' => $organization->id,
        'user_id' => User::factory()->create()->id,
    ]);

    // Owner (1) + le suspendu qu'on réactive -> 2, exactement la limite Starter : doit passer.
    $this->actingAs($owner)
        ->post(route('organization-members.reactivate', $suspendedEmployee))
        ->assertSessionHasNoErrors();

    expect($suspendedEmployee->fresh()->status)->toBe('active');
});
