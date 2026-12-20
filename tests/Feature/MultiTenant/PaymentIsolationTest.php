<?php

use App\Actions\Invoices\RecordPayment;
use App\Models\Customer;
use App\Models\Invoice;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\Payment;
use App\Models\User;
use App\Support\TenantContext;
use Illuminate\Database\QueryException;

function makeOrganizationWithOwnerForPayments(string $name): array
{
    $organization = Organization::factory()->create(['name' => $name]);
    $user = User::factory()->create();

    OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $user->id,
    ]);

    return [$organization, $user];
}

beforeEach(function () {
    [$this->orgA, $this->ownerA] = makeOrganizationWithOwnerForPayments('Payments Org A');
    [$this->orgB, $this->ownerB] = makeOrganizationWithOwnerForPayments('Payments Org B');

    $this->customerA = Customer::factory()->create(['organization_id' => $this->orgA->id]);
    $this->customerB = Customer::factory()->create(['organization_id' => $this->orgB->id]);

    $this->invoiceA = Invoice::factory()->issued()->create([
        'organization_id' => $this->orgA->id,
        'customer_id' => $this->customerA->id,
        'total_amount' => 100,
    ]);

    $this->paymentA = Payment::factory()->create([
        'organization_id' => $this->orgA->id,
        'customer_id' => $this->customerA->id,
        'invoice_id' => $this->invoiceA->id,
        'amount' => 20,
    ]);

    $this->invoiceB = Invoice::factory()->issued()->create([
        'organization_id' => $this->orgB->id,
        'customer_id' => $this->customerB->id,
        'total_amount' => 100,
    ]);

    $this->paymentB = Payment::factory()->create([
        'organization_id' => $this->orgB->id,
        'customer_id' => $this->customerB->id,
        'invoice_id' => $this->invoiceB->id,
    ]);
});

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('fails closed when no tenant context is resolved: no payment is returned', function () {
    app(TenantContext::class)->markUnresolved();

    expect(Payment::count())->toBe(0);
});

it('returns only the active organization payments when context is resolved', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);

    $payments = Payment::all();

    expect($payments)->toHaveCount(1)
        ->and($payments->first()->id)->toBe($this->paymentA->id);
});

it('policy denies viewing another organization payment even with a correct id', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);

    expect($this->ownerA->can('view', $this->paymentB))->toBeFalse();
});

it('http requests cannot record a payment against another organization invoice via its route', function () {
    $this->actingAs($this->ownerA);
    session(['current_organization_id' => $this->orgA->id]);

    $this->post(route('invoices.payments.store', $this->invoiceB), [
        'amount' => 10,
        'payment_method' => 'cash',
        'paid_at' => now()->toDateString(),
    ])->assertNotFound();
});

/**
 * Même stratégie de défense en profondeur que `InvoiceIsolationTest` : la FK composite
 * `(organization_id, customer_id)` reste une seconde ligne de défense même si la validation
 * applicative (jamais `customer_id` fourni par le client — dérivé de la facture) était contournée.
 */
it('the composite FK still rejects a cross-organization customer_id even if application-level derivation is bypassed', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);

    expect(fn () => Payment::query()->create([
        'organization_id' => $this->orgA->id,
        'customer_id' => $this->customerB->id, // appartient à l'organisation B
        'invoice_id' => $this->invoiceA->id,
        'amount' => 10,
        'currency' => 'EUR',
        'payment_method' => 'cash',
        'paid_at' => now(),
    ]))->toThrow(QueryException::class);
});

it('serializes RecordPayment through the locked invoice row scoped to its own organization', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);

    $payment = app(RecordPayment::class)->handle($this->invoiceA, [
        'amount' => 25,
        'payment_method' => 'cash',
        'paid_at' => now()->toDateString(),
    ], $this->ownerA);

    expect($payment->organization_id)->toBe($this->orgA->id)
        ->and($payment->currency)->toBe($this->invoiceA->currency);
});
