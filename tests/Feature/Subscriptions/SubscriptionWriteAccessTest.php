<?php

use App\Models\Customer;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\Subscription;
use App\Models\User;

/**
 * Mission de finalisation, Partie 2.3 : au-delà d'un essai expiré sans abonnement payant actif,
 * les opérations d'écriture sont bloquées (jamais la consultation), les données ne sont jamais
 * supprimées, et l'organisation est redirigée vers `/billing` pour régulariser.
 */
function makeOwnerWithSubscription(): array
{
    $organization = Organization::factory()->create();
    $owner = User::factory()->create(['email_verified_at' => now()]);

    OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
    ]);

    return [$organization, $owner];
}

it('allows reading pages but blocks creating records once the trial has expired', function () {
    [$organization, $owner] = makeOwnerWithSubscription();
    Subscription::factory()->trialExpired()->create(['organization_id' => $organization->id]);

    $this->actingAs($owner)->get(route('customers.index'))->assertOk();

    $this->actingAs($owner)->post(route('customers.store'), [
        'name' => 'Should not be created',
        'email' => 'blocked@example.test',
    ])->assertRedirect(route('billing.index'));

    expect(Customer::where('name', 'Should not be created')->exists())->toBeFalse();
});

it('still allows creating records while the trial is active', function () {
    [$organization, $owner] = makeOwnerWithSubscription();
    Subscription::factory()->trialing()->create(['organization_id' => $organization->id]);

    $this->actingAs($owner)->post(route('customers.store'), [
        'name' => 'Created during trial',
        'email' => 'trial@example.test',
    ])->assertRedirect();

    expect(Customer::where('name', 'Created during trial')->exists())->toBeTrue();
});

/**
 * Filet de sécurité en profondeur (voir `Subscription::isPeriodExpired()`) : un abonnement
 * resté `status = active` en base (webhook Paddle de renouvellement jamais arrivé, par exemple)
 * mais dont `current_period_end` est déjà passé ne doit jamais garder un accès complet pour
 * toujours sur la seule foi de ce statut — sans cette vérification, un unique paiement
 * donnerait un accès illimité indéfiniment.
 */
it('blocks creating records once an "active" subscription period has actually passed its current_period_end', function () {
    [$organization, $owner] = makeOwnerWithSubscription();
    Subscription::factory()->active()->create([
        'organization_id' => $organization->id,
        'current_period_end' => now()->subDay(),
    ]);

    $this->actingAs($owner)->get(route('customers.index'))->assertOk();

    $this->actingAs($owner)->post(route('customers.store'), [
        'name' => 'Should not be created',
        'email' => 'blocked-expired@example.test',
    ])->assertRedirect(route('billing.index'));

    expect(Customer::where('name', 'Should not be created')->exists())->toBeFalse();
});

it('still allows creating records while an active subscription period has not yet ended', function () {
    [$organization, $owner] = makeOwnerWithSubscription();
    Subscription::factory()->active()->create([
        'organization_id' => $organization->id,
        'current_period_end' => now()->addDay(),
    ]);

    $this->actingAs($owner)->post(route('customers.store'), [
        'name' => 'Created while still active',
        'email' => 'still-active@example.test',
    ])->assertRedirect();

    expect(Customer::where('name', 'Created while still active')->exists())->toBeTrue();
});

it('always allows reaching the billing page even when blocked', function () {
    [$organization, $owner] = makeOwnerWithSubscription();
    Subscription::factory()->trialExpired()->create(['organization_id' => $organization->id]);

    $this->actingAs($owner)->get(route('billing.index'))->assertOk();
});
