<?php

use App\Enums\OrganizationRole;
use App\Models\Appointment;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Support\TenantContext;

/**
 * Retour terrain d'Abiola, Partie 1 : vocabulaire simple en français pour l'espace employée sur
 * la page des missions — « Tes missions de ménage », statuts en français, état vide dédié. Le
 * patron garde l'interface anglaise déjà livrée sur la même page (comportement conditionnel au
 * rôle, jamais une traduction globale de l'application).
 *
 * Pas de SSR actif dans cet environnement de test (le serveur Vite n'est pas lancé pendant
 * `php artisan test`) : le HTML initial ne contient donc jamais le texte réellement rendu par
 * React (`assertSee` ne verrait que le HTML serveur, pas le JSX) — on vérifie ici la seule donnée
 * dont dépend la bascule française/anglaise (`organization.role`), dont la branche conditionnelle
 * correspondante a été relue et vérifiée par `npx tsc --noEmit` dans
 * `resources/js/pages/appointments/index.tsx`.
 */
afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('exposes the employee role to the appointments page, which drives the french mission vocabulary', function () {
    [$organization] = makeOwnerWithCustomerAndServiceForAppointments();

    $employeeUser = User::factory()->create(['email_verified_at' => now()]);
    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $employeeUser->id,
        'role' => OrganizationRole::Employee,
    ]);

    $response = $this->actingAs($employeeUser)->get(route('appointments.index'));

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('appointments/index')
        ->where('organization.role', 'employee')
    );
});

it('exposes the owner role to the same page, which keeps the english vocabulary', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    app(TenantContext::class)->setOrganization($organization->id);
    Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
    ]);
    app(TenantContext::class)->markUnresolved();

    $response = $this->actingAs($owner)->get(route('appointments.index'));

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('appointments/index')
        ->where('organization.role', 'owner')
    );
});
