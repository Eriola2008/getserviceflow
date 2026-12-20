<?php

use App\Models\Customer;
use App\Support\TenantContext;

/**
 * Consentement photo Avant/Après (retour terrain d'Abiola, Partie 4, « Protection de la vie
 * privée ») : capturé une fois par cliente, horodaté, jamais bloquant pour démarrer/terminer une
 * mission (seules les photos elles-mêmes le sont — voir `RequiredBeforeAfterPhotoTest.php`).
 */
afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('records a timestamped photo consent when the checkbox is ticked at customer creation', function () {
    [, $owner] = makeOwnerForCustomerController();

    $this->actingAs($owner)->post(route('customers.store'), [
        'name' => 'Sarah Test',
        'photo_consent' => true,
    ])->assertRedirect();

    $customer = Customer::where('name', 'Sarah Test')->first();
    expect($customer->photo_consent_at)->not->toBeNull();
});

it('never records a photo consent when the checkbox is left unticked', function () {
    [, $owner] = makeOwnerForCustomerController();

    $this->actingAs($owner)->post(route('customers.store'), [
        'name' => 'Sarah Test',
    ])->assertRedirect();

    $customer = Customer::where('name', 'Sarah Test')->first();
    expect($customer->photo_consent_at)->toBeNull();
});

it('can withdraw a previously granted photo consent by unticking it on update', function () {
    [$organization, $owner] = makeOwnerForCustomerController();

    app(TenantContext::class)->setOrganization($organization->id);
    $customer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'photo_consent_at' => now(),
    ]);
    app(TenantContext::class)->markUnresolved();

    $this->actingAs($owner)->patch(route('customers.update', $customer), [
        'name' => $customer->name,
    ])->assertRedirect();

    expect($customer->refresh()->photo_consent_at)->toBeNull();
});
