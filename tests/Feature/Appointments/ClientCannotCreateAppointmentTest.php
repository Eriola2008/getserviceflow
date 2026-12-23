<?php

use App\Enums\OrganizationRole;
use App\Models\Appointment;
use App\Models\Customer;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\Service;
use App\Models\User;
use App\Support\TenantContext;

/**
 * Audit explicite (priorité 1, mission "audit complet"), mis à jour pour le Portail Client
 * (demande du porteur du projet, 2026-12-23) : `Customer` implémente désormais `Authenticatable`
 * pour pouvoir se connecter sur son propre guard `customer` (voir `config/auth.php`) — mais cette
 * capacité reste entièrement cloisonnée du produit propriétaire/équipe. Ce fichier démontre par la
 * preuve (pas par lecture de code) que :
 *
 *   1. Un `Customer` authentifié sur le guard `customer` ne satisfait jamais le middleware `auth`
 *      par défaut (guard `web`) : aucune route propriétaire/équipe n'est jamais atteignable, même
 *      en forgeant directement une session sur ce guard.
 *   2. Un utilisateur authentifié SANS aucune adhésion à l'organisation ne peut pas créer de
 *      mission, même par requête HTTP directe (GET du formulaire ET POST du store), avec un 403
 *      propre (jamais une redirection masquant simplement le bouton côté React).
 *   3. Une tentative d'injection d'`organization_id` dans le corps de la requête est sans effet :
 *      la mission créée reste bornée à l'organisation réellement active du créateur (jamais à une
 *      valeur transmise par le client), quel que soit le rôle.
 *   4. OWNER et MANAGER conservent réellement leurs droits de création après cet audit (pas de
 *      régression).
 */
function makeOwnerManagerCustomerAndServiceForClientAudit(): array
{
    $organization = Organization::factory()->create();
    $owner = User::factory()->create(['email_verified_at' => now()]);
    $manager = User::factory()->create(['email_verified_at' => now()]);

    OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
    ]);

    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $manager->id,
        'role' => OrganizationRole::Manager,
    ]);

    $customer = Customer::factory()->create(['organization_id' => $organization->id]);
    $service = Service::factory()->create([
        'organization_id' => $organization->id,
        'default_price' => 100,
        'default_tax_rate' => 20,
        'currency' => 'EUR',
        'estimated_duration_minutes' => 60,
    ]);

    return [$organization, $owner, $manager, $customer, $service];
}

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('cannot reach owner/team routes as a Customer: the customer guard is fully isolated from the web guard', function () {
    $customer = Customer::factory()->create(['password' => 'a-portal-password']);

    // Même avec le portail client activé sur ce compte, une session authentifiée sur le guard
    // 'customer' ne doit jamais satisfaire le middleware `auth` par défaut (guard 'web') qui
    // protège les routes propriétaire/équipe — providers distincts (`config/auth.php`), donc
    // structurellement impossible, pas seulement une question d'autorisation applicative.
    // `actingAs($customer, 'customer')` appelle en interne `Auth::shouldUse('customer')`, un pur
    // raccourci de test qui change le guard PAR DÉFAUT pour le reste du test — jamais ce qui se
    // passe réellement en production (chaque requête HTTP y repart du guard par défaut 'web'
    // configuré dans auth.php). On restaure explicitement ce défaut juste après pour que
    // l'assertion ci-dessous reflète fidèlement le comportement réel.
    $this->actingAs($customer, 'customer');
    $this->app['auth']->shouldUse('web');

    $this->get(route('appointments.create'))->assertRedirect(route('login'));

    expect(auth('web')->check())->toBeFalse()
        ->and(auth('customer')->check())->toBeTrue();
});

it('denies an authenticated user with no organization membership from viewing or submitting the appointment creation form', function () {
    [$organization, , , $customer, $service] = makeOwnerManagerCustomerAndServiceForClientAudit();
    $outsider = User::factory()->create(['email_verified_at' => now()]);

    // Aucune adhésion créée pour $outsider : c'est l'équivalent le plus proche d'un "client" côté
    // utilisateur authentifiable — quelqu'un qui a un compte ServiceFlow mais aucun lien avec
    // cette organisation (ex. un client qui se serait inscrit lui-même).
    $this->actingAs($outsider)->get(route('appointments.create'))->assertForbidden();

    $this->actingAs($outsider)
        ->post(route('appointments.store'), [
            'customer_id' => $customer->id,
            'service_id' => $service->id,
            'title' => 'Tentative non autorisée',
            'scheduled_start_at' => '2026-06-15 09:00:00',
        ])
        ->assertForbidden();

    expect(Appointment::count())->toBe(0);
});

it('ignores a client-supplied organization_id when creating an appointment: the attribute is never mass-assignable from the request', function () {
    [$organization, $owner, , $customer, $service] = makeOwnerManagerCustomerAndServiceForClientAudit();
    $foreignOrganization = Organization::factory()->create();

    $response = $this->actingAs($owner)->post(route('appointments.store'), [
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'title' => 'Intervention',
        'scheduled_start_at' => '2026-06-15 09:00:00',
        // Tentative d'injection : jamais un champ accepté par StoreAppointmentRequest::rules(),
        // doit être silencieusement ignoré plutôt que de permettre de créer une mission rattachée
        // à une autre organisation que celle réellement active du créateur.
        'organization_id' => $foreignOrganization->id,
    ]);

    $response->assertRedirect();

    $appointment = Appointment::sole();
    expect($appointment->organization_id)->toBe($organization->id)
        ->and($appointment->organization_id)->not->toBe($foreignOrganization->id);
});

it('confirms owner and manager both retain legitimate appointment creation rights after this audit', function () {
    [, $owner, $manager, $customer, $service] = makeOwnerManagerCustomerAndServiceForClientAudit();

    $this->actingAs($owner)->post(route('appointments.store'), [
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'title' => 'Mission owner',
        'scheduled_start_at' => '2026-06-15 09:00:00',
    ])->assertRedirect();

    $this->actingAs($manager)->post(route('appointments.store'), [
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'title' => 'Mission manager',
        'scheduled_start_at' => '2026-06-16 09:00:00',
    ])->assertRedirect();

    expect(Appointment::count())->toBe(2);
});
