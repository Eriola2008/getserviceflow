<?php

use App\Enums\OrganizationRole;
use App\Models\Customer;
use App\Models\Invoice;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Support\TenantContext;

/**
 * Correctif de précision (2026-12-25) : audit demandé de bout en bout de la chaîne "facture créée
 * par l'admin -> visible et payable chez le bon client". Exerce la VRAIE route admin
 * (`invoices.store` puis `invoices.issue`), jamais un `Invoice::factory()->issued()->create()`
 * seul — pour prouver que le statut (`draft` vs `issued`), le tenant (`organization_id`), le
 * client (`customer_id`), la Policy, le Global Scope et le téléchargement PDF fonctionnent
 * ensemble, pas seulement chacun isolément (déjà couvert par ailleurs : Lot 8a `InvoiceSentEmailTest`,
 * Lot 8b `ClientInvoicePdfTest`, `ClientPortalDataIsolationTest`).
 */
function makeOwnerAndCustomerForVisibilityTest(): array
{
    $organization = Organization::factory()->create();
    $owner = User::factory()->create(['email_verified_at' => now()]);

    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
        'role' => OrganizationRole::Owner,
    ]);

    $customer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'password' => 'a-strong-password',
    ]);

    return [$organization, $owner, $customer];
}

it('makes an invoice created and issued by the admin immediately visible and downloadable by the right customer only', function () {
    [$organization, $owner, $customer] = makeOwnerAndCustomerForVisibilityTest();
    $otherCustomerSameOrg = Customer::factory()->create([
        'organization_id' => $organization->id,
        'password' => 'another-password',
    ]);
    [, , $customerOtherOrg] = makeOwnerAndCustomerForVisibilityTest();

    // 1. L'admin crée la facture — encore un brouillon, personne ne la voit côté client.
    $this->actingAs($owner)->post(route('invoices.store'), [
        'customer_id' => $customer->id,
        'due_date' => now()->addDays(14)->toDateString(),
        'currency' => 'USD',
        'notes' => 'Visibility audit invoice',
        'items' => [
            ['description' => 'Service rendered', 'quantity' => 1, 'unit_price' => 120, 'tax_rate' => 0],
        ],
    ])->assertRedirect();

    $invoice = Invoice::where('customer_id', $customer->id)->sole();
    expect($invoice->status->value)->toBe('draft');

    $this->actingAs($customer, 'customer')
        ->get(route('client.invoices.index'))
        ->assertInertia(fn ($page) => $page->component('client/invoices/index')->has('invoices', 0));

    // 2. L'admin émet la facture — c'est CE moment qui doit la rendre visible (Lot 8a : avant
    // correction, seul un second clic "Send" séparé notifiait, mais la visibilité elle-même avait
    // déjà été vérifiée correcte ; ce test revérifie les deux ensemble, de bout en bout).
    $this->actingAs($owner)->post(route('invoices.issue', $invoice))->assertRedirect();

    $invoice->refresh();
    expect($invoice->status->value)->toBe('issued');

    // 3. Le bon client la voit.
    $this->actingAs($customer, 'customer')
        ->get(route('client.invoices.index'))
        ->assertInertia(fn ($page) => $page
            ->component('client/invoices/index')
            ->has('invoices', 1)
            ->where('invoices.0.id', $invoice->id));

    // 4. Aucun autre client ne la voit — ni un autre client de la MÊME organisation (le Global
    // Scope organisation seul ne suffit pas à les isoler l'un de l'autre)...
    $this->actingAs($otherCustomerSameOrg, 'customer')
        ->get(route('client.invoices.index'))
        ->assertInertia(fn ($page) => $page->component('client/invoices/index')->has('invoices', 0));

    // ... ni un client d'une autre organisation.
    $this->actingAs($customerOtherOrg, 'customer')
        ->get(route('client.invoices.index'))
        ->assertInertia(fn ($page) => $page->component('client/invoices/index')->has('invoices', 0));

    // 5. Le PDF est téléchargeable par le bon client...
    $this->actingAs($customer, 'customer')
        ->get(route('client.invoices.pdf', $invoice))
        ->assertOk()
        ->assertHeader('content-type', 'application/pdf');

    // ... jamais par un autre client, de la même organisation ou d'une autre (fail-closed : 404,
    // jamais 403, pour ne jamais confirmer l'existence de la facture à qui que ce soit d'autre).
    $this->actingAs($otherCustomerSameOrg, 'customer')
        ->get(route('client.invoices.pdf', $invoice))
        ->assertNotFound();

    $this->actingAs($customerOtherOrg, 'customer')
        ->get(route('client.invoices.pdf', $invoice))
        ->assertNotFound();
});

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});
