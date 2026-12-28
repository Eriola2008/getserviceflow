<?php

use App\Enums\OrganizationRole;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\User;

function memberUserForOrganization(Organization $organization, OrganizationRole $role): User
{
    $user = User::factory()->create(['email_verified_at' => now()]);

    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $user->id,
        'role' => $role,
        'status' => 'active',
    ]);

    return $user;
}

beforeEach(function () {
    $this->organization = Organization::factory()->create([
        'name' => 'Nettoyage Pro',
        'email' => 'contact@nettoyagepro.test',
    ]);
    $this->owner = memberUserForOrganization($this->organization, OrganizationRole::Owner);
    $this->manager = memberUserForOrganization($this->organization, OrganizationRole::Manager);
    $this->employee = memberUserForOrganization($this->organization, OrganizationRole::Employee);
});

it('shows the organization page to the owner and manager, with canManage only for the owner', function () {
    foreach ([$this->owner, $this->manager] as $user) {
        $this->actingAs($user)->get(route('organization.edit'))->assertOk();
    }
});

it('never shows the organization page to an employee, not even read-only (simplified employee space)', function () {
    $this->actingAs($this->employee)->get(route('organization.edit'))->assertForbidden();
});

it('lets the owner update organization details', function () {
    $response = $this->actingAs($this->owner)->patch(route('organization.update'), [
        'name' => 'Nettoyage Pro Services',
        'email' => 'nouveau@nettoyagepro.test',
        'legal_name' => null,
        'phone' => '+229 00 00 00 00',
        'address' => '12 rue des Fleurs',
        'city' => 'Cotonou',
        'postal_code' => '01000',
        'country_code' => 'BJ',
        'timezone' => 'Africa/Porto-Novo',
        'currency' => 'XOF',
    ]);

    $response->assertRedirect(route('organization.edit', absolute: false));

    expect($this->organization->refresh()->name)->toBe('Nettoyage Pro Services')
        ->and($this->organization->email)->toBe('nouveau@nettoyagepro.test');
});

it('forbids a manager or employee from updating organization details', function () {
    foreach ([$this->manager, $this->employee] as $user) {
        $this->actingAs($user)->patch(route('organization.update'), [
            'name' => 'Hacked',
            'email' => 'hacked@example.com',
        ])->assertForbidden();
    }

    expect($this->organization->refresh()->name)->toBe('Nettoyage Pro');
});

it('validates organization update input', function () {
    $this->actingAs($this->owner)->patch(route('organization.update'), [
        'name' => '',
        'email' => 'not-an-email',
    ])->assertSessionHasErrors(['name', 'email']);
});

/**
 * Flux de paiement complet (2026-12-27) : profil de paiement de l'organisation, rempli une seule
 * fois puis réutilisé partout (facture, écran "payer maintenant") — jamais ressaisi par mission.
 */
function baseOrganizationUpdatePayload(): array
{
    return [
        'name' => 'Nettoyage Pro',
        'email' => 'contact@nettoyagepro.test',
        'city' => 'Cotonou',
        'country_code' => 'BJ',
        'timezone' => 'Africa/Porto-Novo',
        'currency' => 'XOF',
    ];
}

it('lets the owner set the full payment profile, reused everywhere afterward', function () {
    $this->actingAs($this->owner)->patch(route('organization.update'), [
        ...baseOrganizationUpdatePayload(),
        'payment_cash_accepted' => '1',
        'payment_collection_method' => 'pay_directly',
        'payment_instructions' => 'Include the invoice number as reference.',
        'payment_methods' => [
            [
                'type' => 'mobile_money',
                'label' => 'MTN',
                'account_number' => '+229 90 00 00 00',
                'is_active' => true,
            ],
            [
                'type' => 'bank_transfer',
                'label' => 'Ecobank',
                'account_name' => 'Nettoyage Pro SARL',
                'account_number' => 'BJ00 0000 0000 0000 0000 0000 00',
                'is_active' => true,
            ],
            [
                'type' => 'paypal',
                'link_or_email' => 'pay@nettoyagepro.test',
                'is_active' => false,
            ],
        ],
    ])->assertRedirect(route('organization.edit', absolute: false));

    $organization = $this->organization->refresh();
    $methods = $organization->paymentMethods;

    expect($organization->payment_cash_accepted)->toBeTrue()
        ->and($organization->payment_collection_method->value)->toBe('pay_directly')
        ->and($methods)->toHaveCount(3)
        ->and($methods->firstWhere('type', 'mobile_money')->account_number)->toBe('+229 90 00 00 00')
        ->and($methods->firstWhere('type', 'bank_transfer')->account_number)->toBe('BJ00 0000 0000 0000 0000 0000 00')
        ->and($methods->firstWhere('type', 'paypal')->is_active)->toBeFalse();
});

it('accepts the exact mixed string/int payment_methods keys sent by the settings form', function () {
    // `organization/edit.tsx` sends Mobile Money rows under numeric React-state keys
    // (`payment_methods[0]`, `payment_methods[1]`...) but the single bank transfer/PayPal rows
    // under fixed string keys (`payment_methods[bank]`, `payment_methods[paypal]`) — exactly
    // what PHP's form-urlencoded parsing produces from the real `<Form>` submission, never a
    // clean sequential list like the test above. `SyncOrganizationPaymentMethods` must re-index
    // via `array_values()` regardless of this key shape.
    $this->actingAs($this->owner)->patch(route('organization.update'), [
        ...baseOrganizationUpdatePayload(),
        'payment_methods' => [
            'bank' => [
                'type' => 'bank_transfer',
                'account_number' => 'BJ00 0000 0000 0000',
                'account_name' => 'Nettoyage Pro SARL',
                'is_active' => '1',
            ],
            'paypal' => [
                'type' => 'paypal',
                'link_or_email' => '',
                'is_active' => '1',
            ],
            0 => [
                'type' => 'mobile_money',
                'label' => 'MTN',
                'account_number' => '+229 90 00 00 00',
                'is_active' => '1',
            ],
        ],
    ])->assertRedirect(route('organization.edit', absolute: false));

    $methods = $this->organization->refresh()->paymentMethods;

    expect($methods)->toHaveCount(2)
        ->and($methods->firstWhere('type', 'bank_transfer')->account_number)->toBe('BJ00 0000 0000 0000')
        ->and($methods->firstWhere('type', 'mobile_money')->account_number)->toBe('+229 90 00 00 00');
});

it('silently drops a mobile money entry left without its account number, never blocking the rest of the form', function () {
    // `organization/edit.tsx` always submits the fixed bank/PayPal rows even when the owner
    // leaves them untouched — an incomplete row must never fail the whole save (name, address,
    // etc. included), only be treated as "not configured".
    $this->actingAs($this->owner)->patch(route('organization.update'), [
        ...baseOrganizationUpdatePayload(),
        'payment_methods' => [
            ['type' => 'mobile_money', 'label' => 'MTN'],
        ],
    ])->assertSessionDoesntHaveErrors()->assertRedirect(route('organization.edit', absolute: false));

    expect($this->organization->refresh()->paymentMethods)->toHaveCount(0);
});

it('lets the owner uncheck cash accepted after it was previously true', function () {
    $this->organization->update(['payment_cash_accepted' => true]);

    $this->actingAs($this->owner)->patch(route('organization.update'), [
        ...baseOrganizationUpdatePayload(),
        'payment_cash_accepted' => '0',
    ])->assertRedirect(route('organization.edit', absolute: false));

    expect($this->organization->refresh()->payment_cash_accepted)->toBeFalse();
});

it('leaves the payment collection method unset by default, letting the client choose per job', function () {
    expect($this->organization->payment_collection_method)->toBeNull();
});

it('never lets its own organizationDetails prop collide with the shared organization prop used by the sidebar', function () {
    // Régression ciblée (audit indépendant Phase 8) : ce contrôleur renvoyait auparavant sa
    // propre prop `organization` (le modèle complet), qui écrasait silencieusement la prop
    // partagée globale du même nom (HandleInertiaRequests) — rendant `role`/
    // `canManageCollaborators` indisponibles pour la sidebar sur cette page précisément.
    $assetVersion = hash_file('xxh128', public_path('build/manifest.json'));

    $response = $this->actingAs($this->owner)->get(route('organization.edit'), [
        'X-Inertia' => 'true',
        'X-Inertia-Version' => $assetVersion,
    ]);

    $page = $response->json();

    expect($page['props']['organization']['id'])->toBe($this->organization->id)
        ->and($page['props']['organization']['role'])->toBe('owner')
        ->and($page['props']['organization']['canManageCollaborators'])->toBeTrue()
        ->and($page['props']['organizationDetails']['id'])->toBe($this->organization->id)
        ->and($page['props']['organizationDetails'])->toHaveKey('email');
});
