<?php

use App\Models\Customer;

/**
 * Auto-inscription client (2026-12-26) : un même e-mail peut désormais appartenir à plusieurs
 * organisations différentes, chacune avec son propre mot de passe (voir
 * `App\Auth\CustomerUserProvider::retrieveByCredentials()`). Ces tests verrouillent le
 * comportement correct — avant ce correctif, seule la ligne retournée en premier par la base
 * était jamais vérifiée, faisant échouer la connexion pour la bonne organisation si elle n'était
 * pas cette ligne-là.
 */
it('logs a customer in to the correct organization when the same email has a different password in another organization', function () {
    $sameEmail = 'client@example.com';

    $firstOrgCustomer = Customer::factory()->create(['email' => $sameEmail, 'password' => 'first-org-password']);
    $secondOrgCustomer = Customer::factory()->create(['email' => $sameEmail, 'password' => 'second-org-password']);

    $response = $this->post(route('client.login.store'), [
        'email' => $sameEmail,
        'password' => 'second-org-password',
    ]);

    $response->assertRedirect(route('client.dashboard'));
    $this->assertAuthenticatedAs($secondOrgCustomer, 'customer');
    $this->assertFalse(auth('customer')->id() === $firstOrgCustomer->id);
});

it('still rejects a wrong password when the same email exists in multiple organizations', function () {
    $sameEmail = 'client@example.com';

    Customer::factory()->create(['email' => $sameEmail, 'password' => 'first-org-password']);
    Customer::factory()->create(['email' => $sameEmail, 'password' => 'second-org-password']);

    $response = $this->post(route('client.login.store'), [
        'email' => $sameEmail,
        'password' => 'completely-wrong-password',
    ]);

    $response->assertSessionHasErrors('email');
    $this->assertGuest('customer');
});
