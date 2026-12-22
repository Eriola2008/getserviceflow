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
 * 04_SECURITY_AND_PERMISSIONS.md §3 : jamais retirer le rôle owner au dernier owner actif.
 *
 * Stratégie de verrouillage (corrige un bug confirmé en audit indépendant : PostgreSQL rejette
 * `SELECT COUNT(*) ... FOR UPDATE`, que SQLite tolère silencieusement — masquant le problème en
 * tests jusqu'à l'exécution réelle contre `serviceflow_test`) :
 *
 *   1. Verrouiller la ligne `organizations` concernée, PAS la ligne `organization_members`, en
 *      premier. C'est ce verrou — sur une ligne unique, sans agrégat — qui sérialise toute
 *      mutation concurrente touchant les owners de cette organisation : deux transactions qui
 *      tenteraient chacune de retirer un owner différent de la même organisation s'exécutent
 *      alors strictement l'une après l'autre, jamais en parallèle.
 *   2. Verrouiller ensuite la ligne `organization_members` ciblée.
 *   3. Revérifier l'autorisation de l'acteur sous ce verrou (défense en profondeur : l'état a pu
 *      changer entre le contrôle du Contrôleur et l'exécution de cette transaction), avec un
 *      message distinct de la règle "dernier owner" ci-dessous.
 *   4. Compter les owners actifs par une requête simple, SANS lockForUpdate() : inutile (le
 *      verrou de l'étape 1 a déjà exclu toute écriture concurrente sur les owners de cette
 *      organisation) et interdit par PostgreSQL de toute façon dès qu'un agrégat est impliqué.
 *
 * Ordre de verrouillage IDENTIQUE dans DeactivateOrganizationMember et
 * ReactivateOrganizationMember (organisation puis membre) — ne jamais inverser, sous peine
 * d'interblocage si deux de ces Actions s'exécutent en concurrence sur la même organisation.
 */
class UpdateOrganizationMemberRole
{
    public function handle(OrganizationMember $member, OrganizationRole $newRole, User $actor): OrganizationMember
    {
        return DB::transaction(function () use ($member, $newRole, $actor) {
            $organization = Organization::query()->whereKey($member->organization_id)->lockForUpdate()->firstOrFail();
            $locked = OrganizationMember::query()->whereKey($member->id)->lockForUpdate()->firstOrFail();

            if ($actor->roleInActiveOrganization() !== OrganizationRole::Owner) {
                throw new AuthorizationException('This action is no longer authorized.');
            }

            if ($locked->role === OrganizationRole::Owner && $newRole !== OrganizationRole::Owner) {
                $activeOwners = OrganizationMember::query()
                    ->where('organization_id', $organization->id)
                    ->where('role', OrganizationRole::Owner)
                    ->where('status', 'active')
                    ->count();

                if ($activeOwners <= 1) {
                    throw new LastActiveOwnerException;
                }
            }

            $oldRole = $locked->role;
            $locked->update(['role' => $newRole]);

            ActivityLog::create([
                'organization_id' => $locked->organization_id,
                'user_id' => $actor->id,
                'action' => 'member.role_updated',
                'subject_type' => OrganizationMember::class,
                'subject_id' => $locked->id,
                'description' => "Role changed from {$oldRole->value} to {$newRole->value}",
            ]);

            return $locked;
        });
    }
}
