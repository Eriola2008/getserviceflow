<?php

namespace App\Actions\OrganizationInvitations;

use App\Enums\InvitationStatus;
use App\Exceptions\OrganizationInvitations\AlreadyOrganizationMemberException;
use App\Exceptions\OrganizationInvitations\InvalidInvitationException;
use App\Exceptions\OrganizationInvitations\InvitationEmailMismatchException;
use App\Models\ActivityLog;
use App\Models\OrganizationInvitation;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Support\TenantContext;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

/**
 * 04_SECURITY_AND_PERMISSIONS.md §9 : acceptation dans une transaction SQL, invitation verrouillée
 * (lockForUpdate) avant toute écriture, aucune élévation possible (le rôle vient exclusivement de
 * l'invitation elle-même, jamais d'une entrée utilisateur).
 */
class AcceptOrganizationInvitation
{
    public function forExistingUser(string $plainToken, User $user): OrganizationMember
    {
        return DB::transaction(function () use ($plainToken, $user) {
            $invitation = $this->lockValidInvitation($plainToken);

            if (strcasecmp($invitation->email, $user->email) !== 0) {
                throw new InvitationEmailMismatchException;
            }

            $alreadyMember = OrganizationMember::query()
                ->where('organization_id', $invitation->organization_id)
                ->where('user_id', $user->id)
                ->exists();

            if ($alreadyMember) {
                throw new AlreadyOrganizationMemberException;
            }

            $member = OrganizationMember::create([
                'organization_id' => $invitation->organization_id,
                'user_id' => $user->id,
                'role' => $invitation->role,
                'status' => 'active',
                'joined_at' => now(),
            ]);

            $this->markAccepted($invitation, $user);

            return $member;
        });
    }

    /**
     * @param  array{name: string, password: string}  $attributes
     * @return array{user: User, member: OrganizationMember}
     */
    public function forNewUser(string $plainToken, array $attributes): array
    {
        return DB::transaction(function () use ($plainToken, $attributes) {
            $invitation = $this->lockValidInvitation($plainToken);

            // L'e-mail provient exclusivement de l'invitation, jamais du formulaire d'inscription :
            // empêche de détourner le lien vers un compte créé avec une autre adresse.
            $user = User::create([
                'name' => $attributes['name'],
                'email' => $invitation->email,
                'password' => Hash::make($attributes['password']),
                'email_verified_at' => now(),
            ]);

            $member = OrganizationMember::create([
                'organization_id' => $invitation->organization_id,
                'user_id' => $user->id,
                'role' => $invitation->role,
                'status' => 'active',
                'joined_at' => now(),
            ]);

            $this->markAccepted($invitation, $user);

            return ['user' => $user, 'member' => $member];
        });
    }

    private function lockValidInvitation(string $plainToken): OrganizationInvitation
    {
        $hash = hash('sha256', $plainToken);

        $invitation = app(TenantContext::class)->runAsSystem(
            fn () => OrganizationInvitation::query()->where('token_hash', $hash)->lockForUpdate()->first()
        );

        if (! $invitation || ! $invitation->isAcceptable()) {
            throw new InvalidInvitationException;
        }

        return $invitation;
    }

    private function markAccepted(OrganizationInvitation $invitation, User $user): void
    {
        $invitation->update([
            'status' => InvitationStatus::Accepted,
            'accepted_at' => now(),
            'accepted_by' => $user->id,
        ]);

        ActivityLog::create([
            'organization_id' => $invitation->organization_id,
            'user_id' => $user->id,
            'action' => 'invitation.accepted',
            'subject_type' => OrganizationInvitation::class,
            'subject_id' => $invitation->id,
        ]);
    }
}
