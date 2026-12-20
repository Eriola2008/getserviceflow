<?php

namespace App\Actions\OrganizationInvitations;

use App\Enums\InvitationStatus;
use App\Enums\OrganizationRole;
use App\Exceptions\OrganizationInvitations\PendingInvitationAlreadyExistsException;
use App\Models\ActivityLog;
use App\Models\Organization;
use App\Models\OrganizationInvitation;
use App\Models\User;
use App\Notifications\OrganizationInvitationNotification;
use App\Support\SubscriptionLimits;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;

class CreateOrganizationInvitation
{
    public function __construct(private readonly SubscriptionLimits $limits) {}

    public function handle(Organization $organization, User $invitedBy, string $email, OrganizationRole $role): OrganizationInvitation
    {
        if ($role === OrganizationRole::Owner) {
            // Défense en profondeur : la Policy/le Form Request doivent déjà l'empêcher, la
            // contrainte CHECK SQL aussi — ce garde-fou applicatif est la troisième couche.
            throw new \InvalidArgumentException('Une invitation ne peut jamais attribuer le rôle owner.');
        }

        $normalizedEmail = Str::lower($email);

        [$invitation, $plainToken] = DB::transaction(function () use ($organization, $invitedBy, $normalizedEmail, $role) {
            // Verrou unique sur la ligne organisation (même convention que CreateCustomer) : sérialise
            // la vérification de la limite d'employés (mission, Partie 2.4) et la détection de
            // doublon face à des invitations concurrentes.
            Organization::query()->whereKey($organization->id)->lockForUpdate()->firstOrFail();

            $alreadyPending = OrganizationInvitation::query()
                ->where('organization_id', $organization->id)
                ->where('email', $normalizedEmail)
                ->pending()
                ->exists();

            if ($alreadyPending) {
                throw new PendingInvitationAlreadyExistsException;
            }

            $this->limits->assertCanAddEmployee($organization);

            $plainToken = Str::random(40);

            $invitation = OrganizationInvitation::create([
                'organization_id' => $organization->id,
                'email' => $normalizedEmail,
                'role' => $role,
                'invited_by' => $invitedBy->id,
                'token_hash' => hash('sha256', $plainToken),
                'status' => InvitationStatus::Pending,
                'expires_at' => now()->addDays((int) config('organization.invitation_ttl_days')),
            ]);

            ActivityLog::create([
                'organization_id' => $organization->id,
                'user_id' => $invitedBy->id,
                'action' => 'invitation.created',
                'subject_type' => OrganizationInvitation::class,
                'subject_id' => $invitation->id,
                'description' => "Invitation envoyée à {$normalizedEmail} (rôle : {$role->value})",
            ]);

            return [$invitation, $plainToken];
        });

        Notification::route('mail', $normalizedEmail)
            ->notify(new OrganizationInvitationNotification($organization, $role->label(), $plainToken));

        return $invitation;
    }
}
