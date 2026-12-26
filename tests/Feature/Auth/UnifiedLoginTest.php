<?php

use App\Models\Customer;
use App\Models\User;

/**
 * Lien de connexion unique (retour terrain, 2026-12-26) : un seul `/login` pour tout le monde —
 * `resources/js/pages/auth/login.tsx` essaie d'abord le guard `web` (Fortify, inchangé, 2FA/
 * passkeys compris), puis, SEULEMENT si l'échec renvoie EXACTEMENT le même message "identifiants
 * invalides" que `ClientAuthController`, retente en silence sur le guard `customer` — jamais un
 * autre message (ex. throttle), jamais affiché à l'écran entre les deux essais. Cette chaîne vit
 * côté frontend (non testable ici) ; ce fichier verrouille l'INVARIANT dont elle dépend : les deux
 * contrôleurs doivent renvoyer le même texte d'erreur mot pour mot, sinon le réessai silencieux ne
 * se déclenche jamais et un client tapant son adresse sur `/login` ne serait jamais connecté.
 */
it('uses the exact same "credentials do not match" wording on both the web and customer guards', function () {
    $user = User::factory()->create();
    $customer = Customer::factory()->create(['password' => 'a-strong-password']);

    $this->post(route('login.store'), [
        'email' => $user->email,
        'password' => 'wrong-password',
    ])->assertSessionHasErrors(['email' => 'These credentials do not match our records.']);

    $this->post(route('client.login.store'), [
        'email' => $customer->email,
        'password' => 'wrong-password',
    ])->assertSessionHasErrors(['email' => 'These credentials do not match our records.']);
});

it('still lets an organization user log in directly through the single /login endpoint, unaffected by the customer guard existing', function () {
    $user = User::factory()->create();

    $response = $this->post(route('login.store'), [
        'email' => $user->email,
        'password' => 'password',
    ]);

    $this->assertAuthenticatedAs($user);
    $response->assertRedirect(route('dashboard', absolute: false));
});

it('still lets a customer log in through the client guard endpoint the unified page falls back to', function () {
    $customer = Customer::factory()->create(['password' => 'a-strong-password']);

    $response = $this->post(route('client.login.store'), [
        'email' => $customer->email,
        'password' => 'a-strong-password',
    ]);

    $this->assertAuthenticatedAs($customer, 'customer');
    $response->assertRedirect(route('client.dashboard'));
});
