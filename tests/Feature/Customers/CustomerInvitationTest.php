<?php

use App\Actions\Customers\ActivateCustomerPortalAccess;
use App\Exceptions\Customers\InvalidCustomerInvitationException;
use App\Models\Appointment;
use App\Models\Customer;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Notifications\CustomerInvitationNotification;
use App\Support\TenantContext;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;

/**
 * Invitation client par e-mail (demande du porteur du projet, 2026-12-24) : couvre l'envoi
 * automatique à la création, l'activation via le lien, le lien expiré, le renvoi, et
 * l'isolation entre clients via ce nouveau chemin d'authentification.
 *
 * Même convention que `InvitationAcceptanceHttpTest` (invitations d'équipe) : plutôt que de
 * récupérer le jeton en clair généré aléatoirement par l'action réelle (jamais stocké nulle
 * part, par conception), les tests d'activation créent directement une ligne avec un jeton
 * CONNU (`hash('sha256', 'known-token')`).
 */
function makeOwnerForCustomerInvitations(): array
{
    $organization = Organization::factory()->create();
    $owner = User::factory()->create(['email_verified_at' => now()]);

    OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
    ]);

    return [$organization, $owner];
}

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('automatically sends an invitation email when a customer is created with an email address', function () {
    Notification::fake();
    [, $owner] = makeOwnerForCustomerInvitations();

    $this->actingAs($owner)->post(route('customers.store'), [
        'name' => 'Clean Partners LLC',
        'email' => 'contact@cleanpartners.test',
    ])->assertRedirect(route('customers.index'));

    $customer = Customer::where('name', 'Clean Partners LLC')->firstOrFail();

    expect($customer->invitation_token_hash)->not->toBeNull()
        ->and($customer->invitation_expires_at)->not->toBeNull()
        ->and($customer->portalStatus()->value)->toBe('invited');

    Notification::assertSentOnDemand(
        CustomerInvitationNotification::class,
        fn ($notification, $channels, $notifiable) => ($notifiable->routes['mail'] ?? null) === 'contact@cleanpartners.test',
    );
});

it('never sends an invitation and never errors when a customer is created without an email', function () {
    Notification::fake();
    [, $owner] = makeOwnerForCustomerInvitations();

    $this->actingAs($owner)->post(route('customers.store'), [
        'name' => 'No Email LLC',
    ])->assertRedirect(route('customers.index'));

    $customer = Customer::where('name', 'No Email LLC')->firstOrFail();

    expect($customer->invitation_token_hash)->toBeNull()
        ->and($customer->portalStatus()->value)->toBe('not_invited');

    Notification::assertNothingSent();
});

it('activates the portal account via the invitation link, hashes the chosen password, and logs the customer in', function () {
    [$organization] = makeOwnerForCustomerInvitations();
    $customer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'password' => null,
        'invitation_token_hash' => hash('sha256', 'known-activation-token'),
        'invitation_expires_at' => now()->addHours(48),
    ]);

    $response = $this->post(route('client.invitations.accept', ['token' => 'known-activation-token']), [
        'password' => 'a-brand-new-password',
        'password_confirmation' => 'a-brand-new-password',
    ]);

    $response->assertRedirect(route('client.dashboard'));
    $this->assertAuthenticatedAs($customer->fresh(), 'customer');

    $fresh = $customer->fresh();
    expect(Hash::check('a-brand-new-password', $fresh->password))->toBeTrue()
        ->and($fresh->invitation_token_hash)->toBeNull()
        ->and($fresh->invitation_expires_at)->toBeNull()
        ->and($fresh->portalStatus()->value)->toBe('active');
});

it('rejects an expired invitation link and never activates the account', function () {
    [$organization] = makeOwnerForCustomerInvitations();
    $customer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'password' => null,
        'invitation_token_hash' => hash('sha256', 'expired-token'),
        'invitation_expires_at' => now()->subHour(),
    ]);

    $response = $this->post(route('client.invitations.accept', ['token' => 'expired-token']), [
        'password' => 'a-brand-new-password',
        'password_confirmation' => 'a-brand-new-password',
    ]);

    $response->assertSessionHasErrors('token');
    expect($customer->fresh()->password)->toBeNull();
    $this->assertGuest('customer');
});

it('rejects a token that does not match any pending invitation', function () {
    expect(fn () => app(ActivateCustomerPortalAccess::class)->handle('never-issued-token', 'a-password'))
        ->toThrow(InvalidCustomerInvitationException::class);
});

it('rejects a link that has already been used once (token cleared on activation)', function () {
    [$organization] = makeOwnerForCustomerInvitations();
    Customer::factory()->create([
        'organization_id' => $organization->id,
        // Déjà activé : le jeton a été effacé par un premier clic, comme le ferait
        // `ActivateCustomerPortalAccess` — un second essai ne retrouve plus aucune ligne.
        'password' => 'already-set-password',
        'invitation_token_hash' => null,
    ]);

    $response = $this->post(route('client.invitations.accept', ['token' => 'reused-token']), [
        'password' => 'another-password',
        'password_confirmation' => 'another-password',
    ]);

    $response->assertSessionHasErrors('token');
});

it('lets the owner resend an invitation, invalidating the previous link', function () {
    Notification::fake();
    [$organization, $owner] = makeOwnerForCustomerInvitations();
    app(TenantContext::class)->setOrganization($organization->id);
    $customer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'email' => 'resend-target@example.test',
        'password' => null,
        'invitation_token_hash' => hash('sha256', 'first-known-token'),
        'invitation_expires_at' => now()->addHours(48),
    ]);
    app(TenantContext::class)->markUnresolved();

    $this->actingAs($owner)
        ->post(route('customers.resend-invitation', $customer->id))
        ->assertRedirect();

    $fresh = $customer->fresh();
    expect($fresh->invitation_token_hash)->not->toBe(hash('sha256', 'first-known-token'));

    // L'ancien lien ne fonctionne plus : son empreinte ne correspond plus à aucune ligne.
    $this->post(route('client.invitations.accept', ['token' => 'first-known-token']), [
        'password' => 'whatever-password',
        'password_confirmation' => 'whatever-password',
    ])->assertSessionHasErrors('token');

    Notification::assertSentOnDemandTimes(CustomerInvitationNotification::class, 1);
});

it('refuses to invite a customer whose email is already used by another active customer account in the same organization', function () {
    [$organization, $owner] = makeOwnerForCustomerInvitations();
    app(TenantContext::class)->setOrganization($organization->id);
    Customer::factory()->create([
        'organization_id' => $organization->id,
        'email' => 'shared@example.test',
        'password' => 'already-active-password',
    ]);
    $customer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'email' => 'shared@example.test',
        'password' => null,
    ]);
    app(TenantContext::class)->markUnresolved();

    $this->actingAs($owner)
        ->post(route('customers.resend-invitation', $customer->id))
        ->assertRedirect();

    expect($customer->fresh()->invitation_token_hash)->toBeNull();
});

it('only lets an activated customer see their own appointments, never another customer of the same organization', function () {
    [$organization] = makeOwnerForCustomerInvitations();
    $customer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'password' => null,
        'invitation_token_hash' => hash('sha256', 'isolation-token'),
        'invitation_expires_at' => now()->addHours(48),
    ]);
    $otherCustomer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'password' => 'another-password',
    ]);

    $mine = Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'title' => 'My own appointment',
    ]);
    Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $otherCustomer->id,
        'title' => 'Someone else appointment',
    ]);

    $this->post(route('client.invitations.accept', ['token' => 'isolation-token']), [
        'password' => 'a-brand-new-password',
        'password_confirmation' => 'a-brand-new-password',
    ])->assertRedirect(route('client.dashboard'));

    $response = $this->get(route('client.appointments.index'));

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('client/appointments/index')
        ->has('appointments', 1)
        ->where('appointments.0.id', $mine->id));
});
