<?php

namespace App\Actions\Subscriptions;

use App\Enums\OrganizationRole;
use App\Models\ActivityLog;
use App\Models\Organization;
use App\Models\OrganizationMember;
use Illuminate\Support\Facades\DB;

/**
 * Appelée à CHAQUE changement de formule réellement payé (jamais sur une simple intention client
 * — voir `RenewSubscription`/`ProcessPaddleWebhookEvent`), dans les deux sens :
 *
 *   - Rétrogradation (nouvelle limite < nombre de membres actifs) : suspend l'excédent en gardant
 *     toujours TOUS les owners actifs (jamais touchés, même si leur nombre dépasse la limite à lui
 *     seul — un owner ne doit jamais perdre l'accès à sa propre organisation par cette mécanique)
 *     puis les non-owners les plus anciens (`joined_at` croissant) jusqu'à la limite. Les membres
 *     suspendus ainsi reçoivent `plan_limit_suspended_at` (jamais une simple `status=suspended`,
 *     indiscernable d'une désactivation manuelle par l'owner) : `EnsureAccountIsActive` leur
 *     refuse déjà toute connexion, et les requêtes de planning déjà filtrées sur `status=active`
 *     (04_SECURITY_AND_PERMISSIONS.md) les excluent déjà — rien à changer ailleurs.
 *   - Upgrade (nouvelle limite >= nombre de membres actifs, ou `null` = illimité) : réactive, par
 *     ordre d'ancienneté, les membres suspendus PAR CETTE MÉCANIQUE précédemment
 *     (`plan_limit_suspended_at` non nul) jusqu'à la capacité disponible — jamais un membre
 *     suspendu manuellement par l'owner/manager (`plan_limit_suspended_at` resté `null`), qui ne
 *     doit jamais se réactiver tout seul au gré des changements de formule.
 */
class SyncEmployeeAccessWithPlanLimit
{
    public function handle(Organization $organization, ?int $newLimit): void
    {
        DB::transaction(function () use ($organization, $newLimit) {
            $locked = Organization::query()->whereKey($organization->id)->lockForUpdate()->firstOrFail();

            if ($newLimit === null) {
                $this->reactivate($locked, null);

                return;
            }

            $activeOwnersCount = OrganizationMember::query()
                ->where('organization_id', $locked->id)
                ->where('role', OrganizationRole::Owner)
                ->where('status', 'active')
                ->count();

            $activeNonOwners = OrganizationMember::query()
                ->where('organization_id', $locked->id)
                ->where('role', '!=', OrganizationRole::Owner)
                ->where('status', 'active')
                ->orderBy('joined_at')
                ->orderBy('id')
                ->get();

            $capacityForNonOwners = max(0, $newLimit - $activeOwnersCount);

            if ($activeNonOwners->count() > $capacityForNonOwners) {
                $activeNonOwners->slice($capacityForNonOwners)->each(
                    fn (OrganizationMember $member) => $this->suspendForPlanLimit($member),
                );

                return;
            }

            $this->reactivate($locked, $capacityForNonOwners - $activeNonOwners->count());
        });
    }

    private function suspendForPlanLimit(OrganizationMember $member): void
    {
        $member->update(['status' => 'suspended', 'plan_limit_suspended_at' => now()]);

        ActivityLog::create([
            'organization_id' => $member->organization_id,
            'action' => 'member.plan_limit_suspended',
            'subject_type' => OrganizationMember::class,
            'subject_id' => $member->id,
            'description' => "Bloqué car l'offre a été rétrogradée en dessous du nombre d'employés actifs.",
        ]);
    }

    /**
     * `$maxCount` = `null` -> aucune limite (formule Pro) ; `0` ou moins -> rien à faire.
     */
    private function reactivate(Organization $organization, ?int $maxCount): void
    {
        if ($maxCount !== null && $maxCount <= 0) {
            return;
        }

        OrganizationMember::query()
            ->where('organization_id', $organization->id)
            ->where('status', 'suspended')
            ->whereNotNull('plan_limit_suspended_at')
            ->orderBy('joined_at')
            ->orderBy('id')
            ->when($maxCount !== null, fn ($query) => $query->limit($maxCount))
            ->get()
            ->each(function (OrganizationMember $member) {
                $member->update(['status' => 'active', 'plan_limit_suspended_at' => null]);

                ActivityLog::create([
                    'organization_id' => $member->organization_id,
                    'action' => 'member.plan_limit_reactivated',
                    'subject_type' => OrganizationMember::class,
                    'subject_id' => $member->id,
                    'description' => "Réactivé après la mise à niveau de l'offre.",
                ]);
            });
    }
}
