<?php

namespace App\Actions\OrganizationMembers;

use App\Enums\OrganizationRole;
use App\Exceptions\OrganizationMembers\OrganizationNotActiveException;
use App\Models\ActivityLog;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\User;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Support\Facades\DB;

/**
 * Même ordre de verrouillage que UpdateOrganizationMemberRole/DeactivateOrganizationMember
 * (organisation puis membre) — précédemment inversé ici (membre puis organisation), ce qui
 * exposait à un interblocage si cette Action s'exécutait en concurrence avec l'une des deux
 * autres sur la même organisation. Pas de règle "dernier owner" ici : réactiver ajoute un owner
 * actif, ne peut jamais en retirer.
 */
class ReactivateOrganizationMember
{
    public function handle(OrganizationMember $member, User $actor): OrganizationMember
    {
        return DB::transaction(function () use ($member, $actor) {
            $organization = Organization::query()->whereKey($member->organization_id)->lockForUpdate()->firstOrFail();
            $locked = OrganizationMember::query()->whereKey($member->id)->lockForUpdate()->firstOrFail();

            $actingRole = $actor->roleInActiveOrganization();
            $authorized = $locked->role === OrganizationRole::Owner
                ? $actingRole === OrganizationRole::Owner
                : in_array($actingRole, [OrganizationRole::Owner, OrganizationRole::Manager], true);

            if (! $authorized) {
                throw new AuthorizationException("Cette action n'est plus autorisée.");
            }

            if (! $organization->isActive()) {
                throw new OrganizationNotActiveException;
            }

            $locked->update(['status' => 'active']);

            ActivityLog::create([
                'organization_id' => $locked->organization_id,
                'user_id' => $actor->id,
                'action' => 'member.reactivated',
                'subject_type' => OrganizationMember::class,
                'subject_id' => $locked->id,
            ]);

            return $locked;
        });
    }
}
