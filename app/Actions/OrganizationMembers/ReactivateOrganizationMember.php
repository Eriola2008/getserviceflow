<?php

namespace App\Actions\OrganizationMembers;

use App\Enums\OrganizationRole;
use App\Exceptions\OrganizationMembers\OrganizationNotActiveException;
use App\Models\ActivityLog;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Support\SubscriptionLimits;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Support\Facades\DB;

/**
 * Même ordre de verrouillage que UpdateOrganizationMemberRole/DeactivateOrganizationMember
 * (organisation puis membre) — précédemment inversé ici (membre puis organisation), ce qui
 * exposait à un interblocage si cette Action s'exécutait en concurrence avec l'une des deux
 * autres sur la même organisation. Pas de règle "dernier owner" ici : réactiver ajoute un owner
 * actif, ne peut jamais en retirer.
 *
 * Correction explicite (limites d'employés par formule) : réactiver un membre suspendu AUGMENTE
 * le nombre de membres actifs exactement comme une invitation acceptée — jamais vérifié ici
 * jusqu'à cette correction, ce qui permettait de contourner la limite en suspendant puis
 * réactivant à volonté. Même exception, même message que `CreateOrganizationInvitation`
 * (`SubscriptionLimits::assertCanAddEmployee()`), pour ne jamais dupliquer la règle.
 */
class ReactivateOrganizationMember
{
    public function __construct(private readonly SubscriptionLimits $limits) {}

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
                throw new AuthorizationException('This action is no longer authorized.');
            }

            if (! $organization->isActive()) {
                throw new OrganizationNotActiveException;
            }

            // Lève `EmployeeLimitExceededException` si la formule actuelle ne laisse plus de
            // place — jamais pour un membre bloqué par la rétrogradation elle-même tant que la
            // formule n'a pas été réellement upgradée (`SyncEmployeeAccessWithPlanLimit` s'en
            // charge automatiquement une fois le paiement confirmé, ceci reste le filet manuel).
            $this->limits->assertCanAddEmployee($organization);

            $locked->update(['status' => 'active', 'plan_limit_suspended_at' => null]);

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
