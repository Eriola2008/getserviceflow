<?php

use App\Actions\Invoices\CreateInvoice;
use App\Models\Customer;
use App\Models\Invoice;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Support\TenantContext;
use Illuminate\Database\QueryException;

function makeOrganizationWithOwnerForInvoices(string $name): array
{
    $organization = Organization::factory()->create(['name' => $name]);
    $user = User::factory()->create();

    $member = OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $user->id,
    ]);

    return [$organization, $user, $member];
}

beforeEach(function () {
    [$this->orgA, $this->ownerA] = makeOrganizationWithOwnerForInvoices('Invoices Org A');
    [$this->orgB, $this->ownerB] = makeOrganizationWithOwnerForInvoices('Invoices Org B');

    $this->customerA = Customer::factory()->create(['organization_id' => $this->orgA->id]);
    $this->customerB = Customer::factory()->create(['organization_id' => $this->orgB->id]);

    $this->invoiceA = Invoice::factory()->create([
        'organization_id' => $this->orgA->id,
        'customer_id' => $this->customerA->id,
    ]);

    $this->invoiceB = Invoice::factory()->create([
        'organization_id' => $this->orgB->id,
        'customer_id' => $this->customerB->id,
    ]);
});

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('fails closed when no tenant context is resolved: no invoice is returned', function () {
    app(TenantContext::class)->markUnresolved();

    expect(Invoice::count())->toBe(0);
});

it('returns only the active organization invoices when context is resolved', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);

    $invoices = Invoice::all();

    expect($invoices)->toHaveCount(1)
        ->and($invoices->first()->id)->toBe($this->invoiceA->id);
});

it('cannot find another organization invoice by direct identifier', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);

    expect(Invoice::find($this->invoiceB->id))->toBeNull();
});

it('policy denies viewing another organization invoice even with a correct id', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);

    expect($this->ownerA->can('view', $this->invoiceB))->toBeFalse();
});

it('http requests cannot access another organization invoice via its route', function () {
    $this->actingAs($this->ownerA);
    session(['current_organization_id' => $this->orgA->id]);

    $this->get(route('invoices.edit', $this->invoiceB))->assertNotFound();
});

/**
 * Même risque que Contract (Phase 6) : composite FK sur `customer_id`, seconde ligne de défense
 * au niveau base même si la validation applicative (Form Request) est contournée.
 */
it('the composite FK still rejects a cross-organization customer_id even if application-level validation is bypassed', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);

    expect(fn () => app(CreateInvoice::class)->handle($this->ownerA, [
        'customer_id' => $this->customerB->id, // appartient à l'organisation B
        'currency' => 'EUR',
        'items' => [
            ['description' => 'Frauduleux', 'quantity' => 1, 'unit_price' => 100, 'tax_rate' => 0],
        ],
    ]))->toThrow(QueryException::class);
});
