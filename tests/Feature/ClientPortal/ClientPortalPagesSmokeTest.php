<?php

use App\Enums\AppointmentRequestStatus;
use App\Enums\CustomerJoinStatus;
use App\Models\AppointmentRequest;
use App\Models\Customer;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Support\TenantContext;

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

/**
 * Bug réel en production (retour terrain, 2026-12-26) : "My Services"
 * (`client.appointments.index`) renvoyait une erreur 500 pour tout client ayant une demande de
 * service `pending`/`awaiting_price_acceptance` avec `payment_collection_method` NULL —
 * `AppointmentRequest::payment_collection_method` est resté nullable en base
 * (`2026_12_24_230000_enrich_appointment_requests_for_free_text_and_pricing`) même après que le
 * contrôleur `ClientAppointmentRequestController::store()` l'ait rendu obligatoire pour toute
 * NOUVELLE demande — une ligne créée avant ce changement (ou par tout autre chemin qui l'omet)
 * garde `payment_collection_method = NULL` indéfiniment. `ClientAppointmentController::index()`
 * lisait `->payment_collection_method->value` sans l'opérateur `?->` déjà utilisé partout
 * ailleurs dans ce même contrôleur (`show()`) — jamais couvert par un test avant ce correctif.
 */
it('lets a customer open My Services even with a legacy pending request that has no payment_collection_method', function () {
    $organization = Organization::factory()->create();
    $customer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'password' => 'a-strong-password',
        'join_status' => CustomerJoinStatus::Accepted,
    ]);

    app(TenantContext::class)->setOrganization($organization->id);
    AppointmentRequest::create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'title' => 'Legacy request without a payment method',
        'status' => AppointmentRequestStatus::Pending,
        'payment_collection_method' => null,
    ]);
    app(TenantContext::class)->markUnresolved();

    $response = $this->actingAs($customer, 'customer')->get(route('client.appointments.index'));

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('client/appointments/index')
        ->where('requests.0.payment_collection_method', null));
});

it('lets a customer accept a firm offer even when the original request never recorded a payment_collection_method', function () {
    [$organization, $owner] = makeOrgOwnerForClientPortalSmoke();
    $customer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'password' => 'a-strong-password',
        'join_status' => CustomerJoinStatus::Accepted,
    ]);

    app(TenantContext::class)->setOrganization($organization->id);
    $member = OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
        'role' => 'owner',
        'status' => 'active',
    ]);
    $appointmentRequest = AppointmentRequest::create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'title' => 'Legacy request without a payment method',
        'status' => AppointmentRequestStatus::AwaitingPriceAcceptance,
        'payment_collection_method' => null,
        'final_price' => 50,
        'price_set_by' => $owner->id,
        'price_set_at' => now(),
        'offered_start_at' => now()->addDay(),
        'offered_member_id' => $member->id,
    ]);
    app(TenantContext::class)->markUnresolved();

    $response = $this->actingAs($customer, 'customer')
        ->post(route('client.appointment-requests.accept-offer', $appointmentRequest));

    $response->assertRedirect();
    $response->assertSessionDoesntHaveErrors();
});

/**
 * Couverture complémentaire (2026-12-26) : chaque page GET du portail client doit s'ouvrir
 * normalement pour un client fraîchement accepté sans aucune donnée (aucune mission, aucune
 * facture, aucun contrat, aucun message) — l'état vide est le cas le plus fréquent pour un
 * nouveau client et n'avait jamais été testé page par page.
 */
it('opens every client portal page without error for a brand new customer with no data at all', function () {
    $organization = Organization::factory()->create();
    $customer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'password' => 'a-strong-password',
        'join_status' => CustomerJoinStatus::Accepted,
    ]);

    $this->actingAs($customer, 'customer');

    $this->get(route('client.dashboard'))->assertOk();
    $this->get(route('client.appointments.index'))->assertOk();
    $this->get(route('client.contracts.index'))->assertOk();
    $this->get(route('client.invoices.index'))->assertOk();
    $this->get(route('client.messages.index'))->assertOk();
    $this->get(route('client.conversations.index'))->assertOk();
    $this->get(route('client.profile.edit'))->assertOk();
    $this->getJson(route('client.notifications.index'))->assertOk();
});

/**
 * Historique multi-organisations (2026-12-26, voir `MultiOrganizationCustomerLoginTest`) : un
 * même client peut avoir rejoint plusieurs entreprises — chacune via sa propre ligne `Customer` —
 * la page doit s'ouvrir normalement une fois connecté à N'IMPORTE LAQUELLE d'entre elles.
 */
it('opens My Services for a customer who has joined several organizations, regardless of which one is active', function () {
    $sameEmail = 'multi-org-client@example.com';

    $firstOrgCustomer = Customer::factory()->create([
        'email' => $sameEmail,
        'password' => 'first-org-password',
        'join_status' => CustomerJoinStatus::Accepted,
    ]);
    $secondOrgCustomer = Customer::factory()->create([
        'email' => $sameEmail,
        'password' => 'second-org-password',
        'join_status' => CustomerJoinStatus::Accepted,
    ]);

    $this->actingAs($firstOrgCustomer, 'customer')
        ->get(route('client.appointments.index'))
        ->assertOk();

    auth('customer')->logout();

    $this->actingAs($secondOrgCustomer, 'customer')
        ->get(route('client.appointments.index'))
        ->assertOk();
});

function makeOrgOwnerForClientPortalSmoke(): array
{
    $organization = Organization::factory()->create();
    $owner = User::factory()->create();

    return [$organization, $owner];
}
