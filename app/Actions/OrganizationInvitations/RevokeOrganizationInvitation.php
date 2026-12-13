<?php

namespace App\Actions\OrganizationInvitations;

use App\Enums\InvitationStatus;
use App\Models\ActivityLog;
use App\Models\OrganizationInvitation;
use App\Models\User;

class RevokeOrganizationInvitation
{
    public function handle(OrganizationInvitation $invitation, User $revokedBy): OrganizationInvitation
    {
        $invitation->update(['status' => InvitationStatus::Revoked]);

        ActivityLog::create([
            'organization_id' => $invitation->organization_id,
            'user_id' => $revokedBy->id,
            'action' => 'invitation.revoked',
            'subject_type' => OrganizationInvitation::class,
            'subject_id' => $invitation->id,
        ]);

        return $invitation;
    }
}
