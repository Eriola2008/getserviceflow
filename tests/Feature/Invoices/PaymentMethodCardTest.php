<?php

use App\Enums\InvoiceStatus;
use App\Enums\OrganizationRole;
use App\Models\Customer;
use App\Models\Invoice;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\PaymentProof;
use App\Models\User;
use App\Support\TenantContext;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

/**
 * Flux de paiement complet (2026-12-27) : `PaymentMethod::Card` n'est jamais qu'une étiquette sur
 * une preuve/un paiement enregistré — aucune colonne nulle part ne pourrait contenir un numéro de
 * carte, le paiement réel se fait hors plateforme via `organizations.payment_card_link`.
 */
it('accepts "card" as a payment method on a submitted proof, and it survives owner validation unchanged', function () {
    Storage::fake('local');

    $organization = Organization::factory()->create();
    $owner = User::factory()->create();
    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
        'role' => OrganizationRole::Owner,
    ]);
    $customer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'password' => 'a-strong-password',
    ]);

    app(TenantContext::class)->setOrganization($organization->id);
    $this->actingAs($owner)->post(route('invoices.store'), [
        'customer_id' => $customer->id,
        'currency' => 'USD',
        'items' => [
            ['description' => 'Deep cleaning', 'quantity' => 1, 'unit_price' => 50, 'tax_rate' => 0],
        ],
    ]);
    $invoice = Invoice::where('customer_id', $customer->id)->sole();
    $this->actingAs($owner)->post(route('invoices.issue', $invoice));
    app(TenantContext::class)->markUnresolved();

    $this->actingAs($customer, 'customer')->post(route('client.invoices.payment-proofs.store', $invoice), [
        'payment_method' => 'card',
        'photo' => UploadedFile::fake()->image('proof.jpg'),
    ])->assertRedirect();

    $proof = PaymentProof::where('invoice_id', $invoice->id)->sole();
    expect($proof->payment_method->value)->toBe('card');

    $this->actingAs($owner)->post(route('payment-proofs.validate', $proof))->assertRedirect();

    expect($invoice->refresh()->status)->toBe(InvoiceStatus::Paid)
        ->and($invoice->payments()->sole()->payment_method)->toBe('card');
});
