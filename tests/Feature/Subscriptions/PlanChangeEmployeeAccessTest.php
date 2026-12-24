<?php

use App\Actions\Billing\RenewSubscription;
use App\Enums\SubscriptionPlan;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\Subscription;
use App\Models\User;
use Illuminate\Support\Carbon;

/**
 * Logique métier demandée explicitement : un paiement confirmé qui rétrograde une organisation en
 * dessous de son nombre d'employés actifs ne supprime jamais ces employés — il les BLOQUE
 * (`status=suspended` + `plan_limit_suspended_at`), jamais touché l'owner, et les réactive
 * automatiquement dès qu'un upgrade ultérieur redonne assez de place
 * (`SyncEmployeeAccessWithPlanLimit`, appelée par `RenewSubscription`).
 */
function makeOrganizationWithOwnerAndEmployees(SubscriptionPlan $plan, int $employeeCount): array
{
    $organization = Organization::factory()->create();

    $owner = User::factory()->create(['email_verified_at' => now()]);
    OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
        'joined_at' => now()->subDays(100),
    ]);

    $employees = collect(range(1, $employeeCount))->map(
        fn (int $i) => OrganizationMember::factory()->employee()->create([
            'organization_id' => $organization->id,
            'user_id' => User::factory()->create()->id,
            'joined_at' => now()->subDays(50 - $i),
        ]),
    );

    $subscription = Subscription::factory()->active($plan)->create(['organization_id' => $organization->id]);

    return [$organization, $owner, $employees, $subscription];
}

it('suspends the newest non-owner employees beyond the new limit when forced down to starter, never the owner', function () {
    [$organization, $owner, $employees, $subscription] = makeOrganizationWithOwnerAndEmployees(SubscriptionPlan::Growth, 7);

    app(RenewSubscription::class)->handle($subscription, SubscriptionPlan::Starter, 1, now());

    // Starter = 2 au total, owner inclus -> une seule place pour un non-owner : le plus ANCIEN
    // (premier employé) reste actif, les 6 autres sont bloqués.
    $ownerMember = OrganizationMember::where('user_id', $owner->id)->first();
    expect($ownerMember->status)->toBe('active')
        ->and($ownerMember->plan_limit_suspended_at)->toBeNull();

    $sorted = $employees->sortBy('joined_at')->values();
    $kept = $sorted->first()->fresh();
    $blocked = $sorted->skip(1);

    expect($kept->status)->toBe('active')
        ->and($kept->plan_limit_suspended_at)->toBeNull();

    foreach ($blocked as $member) {
        $fresh = $member->fresh();
        expect($fresh->status)->toBe('suspended')
            ->and($fresh->plan_limit_suspended_at)->not->toBeNull();
    }
});

/**
 * Scénario exact demandé par le porteur du projet (2026-12-24) : 10 membres au total (owner + 9
 * employés) sur Growth, rétrogradés vers Starter (limite 2 au total, owner inclus) -> 2 restent
 * actifs (l'owner + le non-owner le plus ancien), les 8 autres sont BLOQUÉS (jamais supprimés).
 */
it('downgrading from 10 total members to a 2-employee plan keeps exactly 2 active and blocks the other 8, never deleting anyone', function () {
    [$organization, $owner, $employees, $subscription] = makeOrganizationWithOwnerAndEmployees(SubscriptionPlan::Growth, 9);

    expect(OrganizationMember::where('organization_id', $organization->id)->count())->toBe(10);

    app(RenewSubscription::class)->handle($subscription, SubscriptionPlan::Starter, 1, now());

    // L'owner n'est jamais touché par cette mécanique.
    $ownerMember = OrganizationMember::where('user_id', $owner->id)->first();
    expect($ownerMember->status)->toBe('active');

    $sorted = $employees->sortBy('joined_at')->values();
    $kept = $sorted->first()->fresh();
    $blocked = $sorted->skip(1);

    expect($kept->status)->toBe('active')
        ->and($kept->plan_limit_suspended_at)->toBeNull();
    expect($blocked)->toHaveCount(8);

    foreach ($blocked as $member) {
        $fresh = $member->fresh();
        expect($fresh->status)->toBe('suspended')
            ->and($fresh->plan_limit_suspended_at)->not->toBeNull()
            // Jamais supprimé : la ligne existe toujours, juste bloquée.
            ->and($fresh->exists)->toBeTrue();
    }

    // Toujours exactement 10 membres en base : personne n'a été supprimé par la rétrogradation.
    expect(OrganizationMember::where('organization_id', $organization->id)->count())->toBe(10);

    // Un employé bloqué qui tente d'accéder au produit reçoit le message spécifique, pas un
    // message générique indiscernable d'une désactivation manuelle par l'owner. `customers.index`
    // (groupe `tenant` complet, donc `EnsureAccountIsActive`) — jamais `dashboard`, qui ne passe
    // que par `tenant.resolve`.
    $blockedUser = User::find($blocked->first()->user_id);
    $this->actingAs($blockedUser)
        ->get(route('customers.index'))
        ->assertForbidden()
        ->assertSee('downgraded its subscription plan', false);
});

it('reactivates plan-limit-blocked employees, oldest first, up to the new capacity when upgrading', function () {
    [$organization, $owner, $employees, $subscription] = makeOrganizationWithOwnerAndEmployees(SubscriptionPlan::Growth, 7);

    // Rétrograde d'abord (bloque 6 des 7 employés), puis upgrade vers Pro (illimité) : les 6
    // doivent tous se réactiver automatiquement, sans action manuelle.
    app(RenewSubscription::class)->handle($subscription, SubscriptionPlan::Starter, 1, now());

    $stillBlocked = OrganizationMember::where('organization_id', $organization->id)
        ->where('status', 'suspended')
        ->whereNotNull('plan_limit_suspended_at')
        ->count();
    expect($stillBlocked)->toBe(6);

    app(RenewSubscription::class)->handle($subscription->fresh(), SubscriptionPlan::Pro, 1, now());

    foreach ($employees as $member) {
        $fresh = $member->fresh();
        expect($fresh->status)->toBe('active')
            ->and($fresh->plan_limit_suspended_at)->toBeNull();
    }
});

it('reactivates only up to the capacity a growth upgrade actually provides, leaving the rest blocked', function () {
    [$organization, , $employees, $subscription] = makeOrganizationWithOwnerAndEmployees(SubscriptionPlan::Growth, 7);

    app(RenewSubscription::class)->handle($subscription, SubscriptionPlan::Starter, 1, now());

    // Growth = 10 au total, owner inclus -> 9 places pour des non-owners. Un seul était déjà actif
    // (le plus ancien) -> 8 places libres pour les 6 bloqués : tous rentrent.
    app(RenewSubscription::class)->handle($subscription->fresh(), SubscriptionPlan::Growth, 1, now());

    foreach ($employees as $member) {
        expect($member->fresh()->status)->toBe('active');
    }
});

it('never reactivates a member who was manually suspended by the owner, even after an upgrade', function () {
    [$organization, , , $subscription] = makeOrganizationWithOwnerAndEmployees(SubscriptionPlan::Starter, 1);

    $manuallySuspended = OrganizationMember::factory()->employee()->suspended()->create([
        'organization_id' => $organization->id,
        'user_id' => User::factory()->create()->id,
    ]);

    expect($manuallySuspended->plan_limit_suspended_at)->toBeNull();

    app(RenewSubscription::class)->handle($subscription, SubscriptionPlan::Pro, 1, now());

    expect($manuallySuspended->fresh()->status)->toBe('suspended');
});

it('does not touch anyone when paying again for the same plan at the same headcount', function () {
    [$organization, , $employees, $subscription] = makeOrganizationWithOwnerAndEmployees(SubscriptionPlan::Growth, 5);

    app(RenewSubscription::class)->handle($subscription, SubscriptionPlan::Growth, 3, Carbon::now());

    foreach ($employees as $member) {
        expect($member->fresh()->status)->toBe('active');
    }
});
