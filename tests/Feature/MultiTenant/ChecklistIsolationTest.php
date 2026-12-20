<?php

use App\Models\Checklist;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\Service;
use App\Models\User;
use App\Support\TenantContext;
use Illuminate\Database\QueryException;

function makeOrganizationWithOwnerForChecklists(string $name): array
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
    [$this->orgA, $this->ownerA, $this->memberA] = makeOrganizationWithOwnerForChecklists('Checklists Org A');
    [$this->orgB, $this->ownerB, $this->memberB] = makeOrganizationWithOwnerForChecklists('Checklists Org B');

    $this->checklistA = Checklist::factory()->create(['organization_id' => $this->orgA->id, 'name' => 'Checklist A']);
    $this->checklistB = Checklist::factory()->create(['organization_id' => $this->orgB->id, 'name' => 'Checklist B']);
});

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('fails closed when no tenant context is resolved: no checklist is returned', function () {
    app(TenantContext::class)->markUnresolved();

    expect(Checklist::count())->toBe(0);
});

it('returns only the active organization checklists when context is resolved', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);

    $checklists = Checklist::all();

    expect($checklists)->toHaveCount(1)
        ->and($checklists->first()->id)->toBe($this->checklistA->id);
});

it('cannot find another organization checklist by direct identifier', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);

    expect(Checklist::find($this->checklistB->id))->toBeNull();
});

it('policy denies viewing another organization checklist even with a correct id', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);

    expect($this->ownerA->can('view', $this->checklistB))->toBeFalse();
});

it('http requests cannot access another organization checklist via its route', function () {
    $this->actingAs($this->ownerA);
    session(['current_organization_id' => $this->orgA->id]);

    $this->get(route('checklists.edit', $this->checklistB))->assertNotFound();
});

it('the composite FK still rejects a cross-organization service_id even if application-level validation is bypassed', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);
    $serviceB = Service::factory()->create(['organization_id' => $this->orgB->id]);

    expect(fn () => Checklist::create([
        'service_id' => $serviceB->id,
        'name' => 'Fraude',
        'is_active' => true,
    ]))->toThrow(QueryException::class);
});
