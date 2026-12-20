<?php

namespace App\Policies;

use App\Enums\OrganizationRole;
use App\Models\Contract;
use App\Models\User;

/**
 * 04_SECURITY_AND_PERMISSIONS.md §3.1 « Gestion des contrats » : FULL owner / FULL manager /
 * NONE employee — aucun accès employee au module Contrats, y compris en lecture (contrairement
 * aux services). `updateStatus` couvre les 4 transitions (pause/reprise/clôture/annulation) :
 * même permission que `update`, pas de permission dédiée créée (06_BUSINESS_LOGIC.md §6.6 —
 * choix délibéré, aucune granularité supplémentaire n'est justifiée par un besoin réel en V1).
 * La validité de la transition elle-même (ex. `ended` → `active` refusé) est vérifiée par
 * l'Action, pas par cette Policy : ici on vérifie uniquement QUI peut agir, pas QUELLE transition
 * est permise depuis l'état courant.
 */
class ContractPolicy
{
    public function viewAny(User $user): bool
    {
        return $this->isOwnerOrManager($user);
    }

    public function view(User $user, Contract $contract): bool
    {
        return $this->belongsToActiveOrganization($user, $contract) && $this->isOwnerOrManager($user);
    }

    public function create(User $user): bool
    {
        return $this->isOwnerOrManager($user);
    }

    public function update(User $user, Contract $contract): bool
    {
        return $this->belongsToActiveOrganization($user, $contract) && $this->isOwnerOrManager($user);
    }

    public function updateStatus(User $user, Contract $contract): bool
    {
        return $this->belongsToActiveOrganization($user, $contract) && $this->isOwnerOrManager($user);
    }

    private function isOwnerOrManager(User $user): bool
    {
        return in_array($user->roleInActiveOrganization(), [OrganizationRole::Owner, OrganizationRole::Manager], true);
    }

    private function belongsToActiveOrganization(User $user, Contract $contract): bool
    {
        $activeOrganizationId = $user->activeOrganization()?->id;

        return $activeOrganizationId !== null && $activeOrganizationId === $contract->organization_id;
    }
}
