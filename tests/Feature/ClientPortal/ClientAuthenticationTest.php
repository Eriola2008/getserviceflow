<?php

use App\Models\Customer;

/**
 * Portail client (demande du porteur du projet, 2026-12-23) : guard `customer` entièrement
 * séparé du guard `web` (voir config/auth.php) — ces tests couvrent le cycle complet
 * login/logout/isolation de ce nouveau guard, jamais testé ailleurs.
 */
it('logs in a customer who has been granted portal access and redirects to the dashboard', function () {
    $customer = Customer::factory()->create(['password' => 'a-strong-password']);

    $response = $this->post(route('client.login.store'), [
        'email' => $customer->email,
        'password' => 'a-strong-password',
    ]);

    $response->assertRedirect(route('client.dashboard'));
    $this->assertAuthenticatedAs($customer, 'customer');
});

it('rejects a customer who was never granted portal access, even with the right email', function () {
    $customer = Customer::factory()->create(['password' => null]);

    $response = $this->post(route('client.login.store'), [
        'email' => $customer->email,
        // N'importe quelle valeur : un hash `null` ne correspond structurellement à aucun mot de
        // passe en clair, voir `Hash::check()`.
        'password' => 'anything-at-all',
    ]);

    $response->assertSessionHasErrors('email');
    $this->assertGuest('customer');
});

it('rejects an incorrect password for a customer who does have portal access', function () {
    $customer = Customer::factory()->create(['password' => 'the-real-password']);

    $response = $this->post(route('client.login.store'), [
        'email' => $customer->email,
        'password' => 'a-wrong-guess',
    ]);

    $response->assertSessionHasErrors('email');
    $this->assertGuest('customer');
});

it('logs a customer out and invalidates their portal session', function () {
    $customer = Customer::factory()->create(['password' => 'a-strong-password']);

    $this->actingAs($customer, 'customer');

    $response = $this->post(route('client.logout'));

    // Lien de connexion unique (2026-12-26) : toujours `route('login')`, jamais `client.login` —
    // voir `ClientAuthController::destroy()`.
    $response->assertRedirect(route('login'));
    $this->assertGuest('customer');
});

it('shows the guest client-registration landing page at /client, never a redirect, for an unauthenticated visitor', function () {
    // Un seul espace client (2026-12-26) : `/client` est désormais le point d'entrée public
    // unique (auto-inscription + choix d'entreprise) — jamais un 403/redirect pour un invité,
    // voir `ClientDashboardController::index()`.
    $response = $this->get(route('client.dashboard'));

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page->component('client/guest-landing'));
});

it('redirects an unauthenticated visitor of any OTHER client-portal route to /client itself, never to the owner /login', function () {
    $response = $this->get(route('client.appointments.index'));

    $response->assertRedirect(route('client.dashboard'));
});

it('redirects a direct visit to the old /client/login link to the single unified login page, never breaking it', function () {
    // Retour terrain (2026-12-26) : les e-mails d'invitation déjà envoyés contiennent ce lien —
    // il ne doit jamais devenir une page 404/cassée, seulement rediriger.
    $response = $this->get(route('client.login'));

    $response->assertRedirect(route('login'));
});

it('never grants a logged-in customer access to owner/team routes', function () {
    $customer = Customer::factory()->create(['password' => 'a-strong-password']);

    $this->actingAs($customer, 'customer');
    // `actingAs()` appelle `Auth::shouldUse('customer')`, qui ne reflète jamais le comportement
    // réel d'une requête HTTP de production pour la garde PAR DÉFAUT — voir
    // ClientCannotCreateAppointmentTest pour la même précaution détaillée.
    $this->app['auth']->shouldUse('web');

    $response = $this->get(route('dashboard'));

    $response->assertRedirect(route('login'));
});
