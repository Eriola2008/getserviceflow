<?php

namespace App\Actions\OrganizationInvitations;

use App\Enums\InvitationStatus;
use App\Models\ActivityLog;
use App\Models\OrganizationInvitation;
use App\Models\User;
use App\Notifications\OrganizationInvitationNotification;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;

/**
 * Réutilise la MÊME ligne (jamais une nouvelle) : nouveau token, nouvelle expiration, ancien
 * token immédiatement invalide. Préserve l'index unique anti-duplication (organization_id,
 * lower(email)) WHERE status='pending'.
 */
class ResendOrganizationInvitation
{
    public function handle(OrganizationInvitation $invitation, User $resentBy): OrganizationInvitation
    {
        $plainToken = DB::transaction(function () use ($invitation, $resentBy) {
            $plainToken = Str::random(40);

            $invitation->update([
                'token_hash' => hash('sha256', $plainToken),
                'status' => InvitationStatus::Pending,
                'expires_at' => now()->addDays((int) config('organization.invitation_ttl_days')),
                'accepted_at' => null,
                'accepted_by' => null,
            ]);

            ActivityLog::create([
                'organization_id' => $invitation->organization_id,
                'user_id' => $resentBy->id,
                'action' => 'invitation.resent',
                'subject_type' => OrganizationInvitation::class,
                'subject_id' => $invitation->id,
            ]);

            return $plainToken;
        });

        Notification::route('mail', $invitation->email)
            ->notify(new OrganizationInvitationNotification($invitation->organization, $invitation->role->label(), $plainToken));

        return $invitation;
    }
}
