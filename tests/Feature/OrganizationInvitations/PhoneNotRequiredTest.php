<?php

use App\Enums\OrganizationRole;
use App\Http\Requests\OrganizationInvitations\AcceptOrganizationInvitationRequest;
use App\Http\Requests\OrganizationInvitations\StoreOrganizationInvitationRequest;
use App\Models\Organization;
use App\Models\OrganizationInvitation;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Support\TenantContext;
use Illuminate\Support\Facades\Schema;

/**
 * Audit priorité pré-Phase 10 (section "invitations et authentification — email seulement") :
 * confirme explicitement par le test ce que l'audit du code a déjà établi — aucun numéro de
 * téléphone n'est jamais exigé pour inviter ou créer un compte employé. Rien n'a été modifié ici :
 * ce fichier documente/verrouille un comportement déjà conforme, pour éviter une régression
 * future (ex. un champ `phone` ajouté par erreur à l'une des deux Form Requests).
 */
afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('has no phone column on the users table: the employee account itself cannot carry one, let alone require it', function () {
    expect(Schema::hasColumn('users', 'phone'))->toBeFalse();
});

it('never validates a phone field on invitation creation or acceptance', function () {
    expect(array_key_exists('phone', (new StoreOrganizationInvitationRequest)->rules()))->toBeFalse()
        ->and(array_key_exists('phone', (new AcceptOrganizationInvitationRequest)->rules()))->toBeFalse();
});

it('lets the owner send an invitation with only an e-mail and a role, for manager and employee', function (OrganizationRole $role) {
    $organization = Organization::factory()->create();
    $owner = User::factory()->create(['email_verified_at' => now()]);

    OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
    ]);

    // 1-3. Le responsable ne saisit que l'e-mail et le rôle — jamais de nom, jamais de téléphone
    // (04_SECURITY_AND_PERMISSIONS.md §9, StoreOrganizationInvitationRequest).
    $this->actingAs($owner)->post(route('organization-invitations.store'), [
        'email' => 'new.hire@example.com',
        'role' => $role->value,
    ])->assertRedirect();

    $invitation = OrganizationInvitation::where('email', 'new.hire@example.com')->first();

    expect($invitation)->not->toBeNull()
        ->and($invitation->role)->toBe($role);
})->with([
    'manager' => [OrganizationRole::Manager],
    'employee' => [OrganizationRole::Employee],
]);

it('lets a brand-new hire accept an invitation and create their account with only a name and a password, for manager and employee', function (OrganizationRole $role) {
    $organization = Organization::factory()->create();

    OrganizationInvitation::factory()
        ->state(['role' => $role])
        ->withPlainToken('no-phone-token-'.$role->value)
        ->create([
            'organization_id' => $organization->id,
            'email' => 'new.hire+'.$role->value.'@example.com',
        ]);

    // 4-6. L'employé reçoit l'e-mail, suit le lien, et ne saisit que son nom et son mot de passe
    // (jamais de téléphone) pour créer son compte et accepter l'invitation.
    $response = $this->post(route('invitations.accept', ['token' => 'no-phone-token-'.$role->value]), [
        'name' => 'New Hire',
        'password' => 'correct-horse-battery-staple',
        'password_confirmation' => 'correct-horse-battery-staple',
    ]);

    $response->assertRedirect();

    // 7. Le compte créé ne porte aucune colonne téléphone (inexistante sur `users`) et peut se
    // connecter avec e-mail + mot de passe uniquement (authentification Fortify inchangée).
    $newUser = User::where('email', 'new.hire+'.$role->value.'@example.com')->first();
    expect($newUser)->not->toBeNull();

    $membership = OrganizationMember::where('organization_id', $organization->id)
        ->where('user_id', $newUser->id)
        ->first();

    expect($membership)->not->toBeNull()
        ->and($membership->role)->toBe($role)
        ->and($membership->status)->toBe('active');
})->with([
    'manager' => [OrganizationRole::Manager],
    'employee' => [OrganizationRole::Employee],
]);
