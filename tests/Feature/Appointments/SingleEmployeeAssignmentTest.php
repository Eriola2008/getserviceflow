<?php

use App\Enums\OrganizationRole;
use App\Models\Appointment;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Support\TenantContext;

/**
 * MVP (retour terrain d'Abiola) : une mission ne peut être attribuée qu'à une seule employée à
 * la création — jamais toute l'équipe sélectionnée en une fois. `appointment_assignments` reste
 * many-to-many (un manager peut toujours en affecter d'autres après coup via
 * `appointments.assign`) ; seule la création est bornée à 1.
 */
afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('rejects creating an appointment with more than one team member assigned at once', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $memberA = OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => User::factory()->create()->id,
        'role' => OrganizationRole::Employee,
    ]);
    $memberB = OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => User::factory()->create()->id,
        'role' => OrganizationRole::Employee,
    ]);

    $response = $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service, [
        'organization_member_ids' => [$memberA->id, $memberB->id],
    ]));

    $response->assertSessionHasErrors('organization_member_ids');
});

it('allows creating an appointment assigned to exactly one team member', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $member = OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => User::factory()->create()->id,
        'role' => OrganizationRole::Employee,
    ]);

    $response = $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service, [
        'organization_member_ids' => [$member->id],
    ]));

    $response->assertRedirect();

    app(TenantContext::class)->setOrganization($organization->id);
    $appointment = Appointment::query()->latest()->first();
    expect($appointment->assignments()->count())->toBe(1)
        ->and($appointment->assignments()->first()->organization_member_id)->toBe($member->id);
});
