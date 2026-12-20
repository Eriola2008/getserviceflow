<?php

use App\Actions\Contracts\CreateContract;
use App\Models\Contract;
use App\Models\Customer;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\Service;
use App\Models\User;
use App\Support\TenantContext;
use Illuminate\Database\QueryException;

function makeOrganizationWithOwnerForContracts(string $name): array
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
    [$this->orgA, $this->ownerA, $this->memberA] = makeOrganizationWithOwnerForContracts('Contracts Org A');
    [$this->orgB, $this->ownerB, $this->memberB] = makeOrganizationWithOwnerForContracts('Contracts Org B');

    $this->customerA = Customer::factory()->create(['organization_id' => $this->orgA->id]);
    $this->serviceA = Service::factory()->create(['organization_id' => $this->orgA->id]);
    $this->customerB = Customer::factory()->create(['organization_id' => $this->orgB->id]);
    $this->serviceB = Service::factory()->create(['organization_id' => $this->orgB->id]);

    $this->contractA = Contract::factory()->create([
        'organization_id' => $this->orgA->id,
        'customer_id' => $this->customerA->id,
        'service_id' => $this->serviceA->id,
    ]);

    $this->contractB = Contract::factory()->create([
        'organization_id' => $this->orgB->id,
        'customer_id' => $this->customerB->id,
        'service_id' => $this->serviceB->id,
    ]);
});

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('fails closed when no tenant context is resolved: no contract is returned', function () {
    app(TenantContext::class)->markUnresolved();

    expect(Contract::count())->toBe(0);
});

it('returns only the active organization contracts when context is resolved', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);

    $contracts = Contract::all();

    expect($contracts)->toHaveCount(1)
        ->and($contracts->first()->id)->toBe($this->contractA->id);
});

it('cannot find another organization contract by direct identifier', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);

    expect(Contract::find($this->contractB->id))->toBeNull();
});

it('policy denies viewing another organization contract even with a correct id', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);

    expect($this->ownerA->can('view', $this->contractB))->toBeFalse();
});

it('switching context between two simulated requests never leaks the previous organization', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);
    expect(Contract::all()->pluck('id'))->toEqual(collect([$this->contractA->id]));

    app(TenantContext::class)->markUnresolved();

    app(TenantContext::class)->setOrganization($this->orgB->id);
    expect(Contract::all()->pluck('id'))->toEqual(collect([$this->contractB->id]));
});

it('http requests cannot access another organization contract via its route', function () {
    $this->actingAs($this->ownerA);
    session(['current_organization_id' => $this->orgA->id]);

    $this->get(route('contracts.edit', $this->contractB))->assertNotFound();
});

/**
 * Risque spécifique à Contract, absent de Customer en Phase 4 : une ressource qui référence DEUX
 * autres tables tenant-scoped (customer_id, service_id). La protection applicative (Form Request,
 * voir ContractControllerTest) est la première ligne de défense ; ce test vérifie la seconde ligne,
 * au niveau base — même en contournant complètement la validation applicative via un appel direct
 * à l'Action avec des identifiants bruts d'une autre organisation.
 */
it('the composite FK still rejects a cross-organization customer_id even if application-level validation is bypassed', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);

    expect(fn () => app(CreateContract::class)->handle($this->ownerA, [
        'customer_id' => $this->customerB->id, // appartient à l'organisation B
        'service_id' => $this->serviceA->id,
        'title' => 'Contrat frauduleux',
        'unit_price' => 100,
        'tax_rate' => 20,
        'currency' => 'EUR',
        'start_date' => '2026-01-01',
        'schedule' => [
            'frequency' => 'daily',
            'recurrence_rule' => ['interval' => 1],
            'start_date' => '2026-01-01',
            'start_time' => '09:00',
        ],
    ]))->toThrow(QueryException::class);
});

it('the composite FK still rejects a cross-organization service_id even if application-level validation is bypassed', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);

    expect(fn () => app(CreateContract::class)->handle($this->ownerA, [
        'customer_id' => $this->customerA->id,
        'service_id' => $this->serviceB->id, // appartient à l'organisation B
        'title' => 'Contrat frauduleux',
        'unit_price' => 100,
        'tax_rate' => 20,
        'currency' => 'EUR',
        'start_date' => '2026-01-01',
        'schedule' => [
            'frequency' => 'daily',
            'recurrence_rule' => ['interval' => 1],
            'start_date' => '2026-01-01',
            'start_time' => '09:00',
        ],
    ]))->toThrow(QueryException::class);
});
