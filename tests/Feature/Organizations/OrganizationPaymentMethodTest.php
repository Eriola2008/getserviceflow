<?php

use App\Models\Organization;
use App\Support\PaymentDetailsPresenter;
use App\Support\TenantContext;

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('reports no active payment method for a brand-new organization', function () {
    $organization = Organization::factory()->create(['payment_cash_accepted' => false]);

    expect($organization->hasActivePaymentMethod())->toBeFalse();
});

it('is active via cash alone, with zero configured methods', function () {
    $organization = Organization::factory()->create(['payment_cash_accepted' => true]);

    expect($organization->hasActivePaymentMethod())->toBeTrue();
});

it('is active via a single active method row, with cash off', function () {
    $organization = Organization::factory()->create(['payment_cash_accepted' => false]);
    app(TenantContext::class)->setOrganization($organization->id);
    $organization->paymentMethods()->create([
        'type' => 'mobile_money',
        'account_number' => '+229 90 00 00 00',
        'is_active' => true,
    ]);

    expect($organization->hasActivePaymentMethod())->toBeTrue();
});

it('is inactive when every configured method is disabled and cash is off', function () {
    $organization = Organization::factory()->create(['payment_cash_accepted' => false]);
    app(TenantContext::class)->setOrganization($organization->id);
    $organization->paymentMethods()->create([
        'type' => 'mobile_money',
        'account_number' => '+229 90 00 00 00',
        'is_active' => false,
    ]);

    expect($organization->hasActivePaymentMethod())->toBeFalse();
});

it('presents multiple active Mobile Money accounts and excludes inactive or other-organization rows', function () {
    $organization = Organization::factory()->create(['payment_cash_accepted' => false]);
    $otherOrganization = Organization::factory()->create();

    app(TenantContext::class)->setOrganization($organization->id);
    $organization->paymentMethods()->create([
        'type' => 'mobile_money',
        'label' => 'MTN',
        'account_number' => '+229 90 00 00 01',
        'is_active' => true,
    ]);
    $organization->paymentMethods()->create([
        'type' => 'mobile_money',
        'label' => 'Moov',
        'account_number' => '+229 90 00 00 02',
        'is_active' => true,
    ]);
    $organization->paymentMethods()->create([
        'type' => 'bank_transfer',
        'account_number' => 'BJ00 0000',
        'is_active' => false,
    ]);
    app(TenantContext::class)->markUnresolved();

    app(TenantContext::class)->setOrganization($otherOrganization->id);
    $otherOrganization->paymentMethods()->create([
        'type' => 'paypal',
        'link_or_email' => 'other@example.test',
        'is_active' => true,
    ]);
    app(TenantContext::class)->markUnresolved();

    // Même principe que chaque requête réelle (`ResolveClientTenantContext`) : un seul contexte
    // résolu à la fois, celui de l'organisation réellement demandée — jamais celui laissé par la
    // création des données de l'autre organisation juste au-dessus.
    app(TenantContext::class)->setOrganization($organization->id);
    $presented = PaymentDetailsPresenter::present($organization->fresh());

    expect($presented['hasActiveMethod'])->toBeTrue()
        ->and($presented['methods'])->toHaveCount(2)
        ->and(collect($presented['methods'])->pluck('accountNumber')->all())
        ->toBe(['+229 90 00 00 01', '+229 90 00 00 02']);
});

it('returns an empty, inactive presentation for a null organization', function () {
    $presented = PaymentDetailsPresenter::present(null);

    expect($presented['hasActiveMethod'])->toBeFalse()
        ->and($presented['methods'])->toBe([]);
});
