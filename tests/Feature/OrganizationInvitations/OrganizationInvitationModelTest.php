<?php

use App\Enums\InvitationStatus;
use App\Models\OrganizationInvitation;
use App\Support\TenantContext;

it('is acceptable only when pending and not expired', function () {
    $pending = OrganizationInvitation::factory()->create(['expires_at' => now()->addDay()]);
    $expired = OrganizationInvitation::factory()->expired()->create();
    $accepted = OrganizationInvitation::factory()->accepted()->create(['expires_at' => now()->addDay()]);
    $revoked = OrganizationInvitation::factory()->revoked()->create(['expires_at' => now()->addDay()]);

    expect($pending->isAcceptable())->toBeTrue()
        ->and($expired->isAcceptable())->toBeFalse()
        ->and($accepted->isAcceptable())->toBeFalse()
        ->and($revoked->isAcceptable())->toBeFalse();
});

it('hides the token hash from array/JSON representation', function () {
    $invitation = OrganizationInvitation::factory()->create();

    expect($invitation->toArray())->not->toHaveKey('token_hash');
});

it('the pending scope only returns pending invitations', function () {
    OrganizationInvitation::factory()->count(2)->create(['status' => InvitationStatus::Pending]);
    OrganizationInvitation::factory()->accepted()->create();
    OrganizationInvitation::factory()->revoked()->create();

    // Les invitations ci-dessus appartiennent chacune à une organisation différente (factory par
    // défaut) : on interroge donc explicitement hors contexte tenant, comme le fait la commande
    // d'expiration — ce n'est pas le scope organization_id qui est testé ici, mais `pending()`.
    $pendingCount = app(TenantContext::class)->runAsSystem(fn () => OrganizationInvitation::pending()->count());

    expect($pendingCount)->toBe(2);
});
