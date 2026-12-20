<?php

use App\Enums\SubscriptionPlan;
use App\Models\Appointment;
use App\Models\Customer;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\Service;
use App\Models\Subscription;
use App\Models\User;

/**
 * Mission de finalisation, Partie 2.4 : limite de 30 missions/mois du plan STARTER appliquée côté
 * serveur sur la création d'intervention. Le compteur porte sur le mois civil en cours, y compris
 * les interventions annulées/supprimées (voir `SubscriptionLimits`).
 */
function makeOwnerOnStarterPlanWithCustomerAndService(): array
{
    $organization = Organization::factory()->create();
    $owner = User::factory()->create(['email_verified_at' => now()]);

    OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
    ]);

    Subscription::factory()->active(SubscriptionPlan::Starter)->create(['organization_id' => $organization->id]);

    $customer = Customer::factory()->create(['organization_id' => $organization->id]);
    $service = Service::factory()->create(['organization_id' => $organization->id, 'is_active' => true]);

    return [$organization, $owner, $customer, $service];
}

function appointmentPayload(Customer $customer, Service $service): array
{
    return [
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'title' => 'Standard cleaning',
        'scheduled_start_at' => now()->addDay()->format('Y-m-d\TH:i'),
    ];
}

it('blocks creating the 31st appointment of the month on the starter plan', function () {
    [$organization, $owner, $customer, $service] = makeOwnerOnStarterPlanWithCustomerAndService();

    Appointment::factory()->count(30)->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'created_at' => now(),
    ]);

    $this->actingAs($owner)->post(route('appointments.store'), appointmentPayload($customer, $service))->assertRedirect();

    expect(Appointment::where('organization_id', $organization->id)->count())->toBe(30);
});

it('still counts cancelled or soft-deleted appointments against the monthly quota', function () {
    [$organization, $owner, $customer, $service] = makeOwnerOnStarterPlanWithCustomerAndService();

    Appointment::factory()->count(28)->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'created_at' => now(),
    ]);

    $cancelled = Appointment::factory()->cancelled()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'created_at' => now(),
    ]);
    $cancelled->delete();

    $deleted = Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'created_at' => now(),
    ]);
    $deleted->delete();

    // 28 actives + 2 annulées/supprimées = 30, déjà à la limite : la 31e doit être bloquée.
    $this->actingAs($owner)->post(route('appointments.store'), appointmentPayload($customer, $service));

    expect(Appointment::withTrashed()->where('organization_id', $organization->id)->count())->toBe(30);
});

it('allows creating appointments again once the organization upgrades to growth', function () {
    [$organization, $owner, $customer, $service] = makeOwnerOnStarterPlanWithCustomerAndService();

    Appointment::factory()->count(30)->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'created_at' => now(),
    ]);

    Subscription::where('organization_id', $organization->id)->update(['plan' => SubscriptionPlan::Growth]);

    $this->actingAs($owner)->post(route('appointments.store'), appointmentPayload($customer, $service));

    expect(Appointment::where('organization_id', $organization->id)->count())->toBe(31);
});
