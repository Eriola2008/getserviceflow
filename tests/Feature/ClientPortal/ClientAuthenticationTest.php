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

    $response->assertRedirect(route('client.login'));
    $this->assertGuest('customer');
});

it('redirects an unauthenticated visitor of the client portal to the client login page, never the owner login page', function () {
    $response = $this->get(route('client.dashboard'));

    $response->assertRedirect(route('client.login'));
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
