<?php

use App\Enums\OrganizationRole;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\OrganizationSetting;
use App\Models\User;
use App\Support\TenantContext;

function makeOrganizationWithOwner(string $name): array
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
    [$this->orgA, $this->ownerA, $this->memberA] = makeOrganizationWithOwner('Organisation A');
    [$this->orgB, $this->ownerB, $this->memberB] = makeOrganizationWithOwner('Organisation B');

    $this->settingA = OrganizationSetting::factory()->create([
        'organization_id' => $this->orgA->id,
        'setting_key' => 'theme',
    ]);

    $this->settingB = OrganizationSetting::factory()->create([
        'organization_id' => $this->orgB->id,
        'setting_key' => 'theme',
    ]);
});

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('fails closed when no tenant context is resolved: no organization-scoped data is returned', function () {
    app(TenantContext::class)->markUnresolved();

    expect(OrganizationSetting::count())->toBe(0);
});

it('returns only the active organization data when context is resolved', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);

    $settings = OrganizationSetting::all();

    expect($settings)->toHaveCount(1)
        ->and($settings->first()->id)->toBe($this->settingA->id);
});

it('cannot find another organization resource by direct identifier', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);

    expect(OrganizationSetting::find($this->settingB->id))->toBeNull();
});

it('cannot access another organization resource through an Eloquent relation either', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);

    // Le Global Scope s'applique à TOUTE requête Eloquent sur OrganizationSetting, y compris au
    // travers d'une relation chargée depuis l'organisation B elle-même : la contrainte du scope
    // (organization_id = A) et celle de la relation (organization_id = B) sont contradictoires,
    // donc aucune ligne ne peut jamais correspondre. C'est une protection plus forte que prévu —
    // et c'est le comportement correct à figer dans ce test.
    $relationResult = $this->orgB->refresh()->settings()->find($this->settingB->id);

    expect($relationResult)->toBeNull()
        ->and(OrganizationSetting::query()->whereKey($this->settingB->id)->exists())->toBeFalse();
});

it('policy denies viewing another organization setting even with a correct id', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);

    expect($this->ownerA->can('view', $this->settingB))->toBeFalse();
});

it('policy denies viewing another organization member even though OrganizationMember has no global scope', function () {
    app(TenantContext::class)->setOrganization($this->orgA->id);

    // OrganizationMember n'a volontairement aucun scope global (évite la dépendance circulaire
    // avec la résolution du TenantContext) : find() réussit techniquement, mais la Policy DOIT
    // refuser l'accès. C'est la vérification la plus critique de ce choix architectural.
    $foundDirectly = OrganizationMember::find($this->memberB->id);

    expect($foundDirectly)->not->toBeNull()
        ->and($this->ownerA->can('view', $this->memberB))->toBeFalse();
});

it('system context bypasses tenant isolation explicitly and only for its callback', function () {
    app(TenantContext::class)->markUnresolved();

    $allSettingsCount = app(TenantContext::class)->runAsSystem(
        fn () => OrganizationSetting::count()
    );

    expect($allSettingsCount)->toBe(2)
        ->and(OrganizationSetting::count())->toBe(0); // retour au fail-closed hors du callback
});

it('switching context between two simulated requests never leaks the previous organization', function () {
    // Requête simulée n°1
    app(TenantContext::class)->setOrganization($this->orgA->id);
    expect(OrganizationSetting::all()->pluck('id'))->toEqual(collect([$this->settingA->id]));

    // Fin de requête : remise à zéro (c'est ce que fait ResolveOrganizationContext à chaque requête)
    app(TenantContext::class)->markUnresolved();

    // Requête simulée n°2, utilisateur différent, organisation différente
    app(TenantContext::class)->setOrganization($this->orgB->id);
    expect(OrganizationSetting::all()->pluck('id'))->toEqual(collect([$this->settingB->id]));
});

it('throws when creating a tenant-aware record without a resolved context and without explicit organization_id', function () {
    app(TenantContext::class)->markUnresolved();

    expect(fn () => OrganizationSetting::create(['setting_key' => 'x', 'setting_value' => []]))
        ->toThrow(RuntimeException::class);
});
