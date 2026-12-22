<?php

namespace App\Actions\OrganizationMembers;

use App\Enums\OrganizationRole;
use App\Exceptions\OrganizationMembers\LastActiveOwnerException;
use App\Models\ActivityLog;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\User;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Support\Facades\DB;

/**
 * Même stratégie de verrouillage que UpdateOrganizationMemberRole (voir sa documentation) :
 * organisation verrouillée en premier (sérialise les mutations concurrentes touchant les owners
 * de cette organisation), membre verrouillé ensuite, comptage des owners actifs SANS
 * lockForUpdate() (inutile sous ce verrou, et de toute façon rejeté par PostgreSQL avec un
 * agrégat). Ordre de verrouillage identique dans les trois Actions de ce dossier — jamais
 * inversé, pour exclure tout interblocage entre elles.
 */
class DeactivateOrganizationMember
{
    public function handle(OrganizationMember $member, User $actor): OrganizationMember
    {
        return DB::transaction(function () use ($member, $actor) {
            $organization = Organization::query()->whereKey($member->organization_id)->lockForUpdate()->firstOrFail();
            $locked = OrganizationMember::query()->whereKey($member->id)->lockForUpdate()->firstOrFail();

            // Revérification de l'autorisation sous verrou (défense en profondeur face à un
            // changement d'état concurrent de l'acteur) — distincte de la règle "dernier owner"
            // vérifiée séparément ci-dessous, pour conserver un message d'erreur spécifique à
            // chacune des deux causes de refus possibles.
            $actingRole = $actor->roleInActiveOrganization();
            $authorized = $locked->role === OrganizationRole::Owner
                ? $actingRole === OrganizationRole::Owner
                : in_array($actingRole, [OrganizationRole::Owner, OrganizationRole::Manager], true);

            if (! $authorized) {
                throw new AuthorizationException('This action is no longer authorized.');
            }

            if ($locked->role === OrganizationRole::Owner) {
                $activeOwners = OrganizationMember::query()
                    ->where('organization_id', $organization->id)
                    ->where('role', OrganizationRole::Owner)
                    ->where('status', 'active')
                    ->count();

                if ($activeOwners <= 1) {
                    throw new LastActiveOwnerException;
                }
            }

            $locked->update(['status' => 'suspended']);

            ActivityLog::create([
                'organization_id' => $locked->organization_id,
                'user_id' => $actor->id,
                'action' => 'member.deactivated',
                'subject_type' => OrganizationMember::class,
                'subject_id' => $locked->id,
            ]);

            return $locked;
        });
    }
}
