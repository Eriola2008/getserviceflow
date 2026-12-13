<?php

namespace App\Policies;

use App\Enums\OrganizationRole;
use App\Models\OrganizationMember;
use App\Models\User;

/**
 * Matrice 04_SECURITY_AND_PERMISSIONS.md §3.1 : « Membres & rôles » (FULL owner / READ manager /
 * NONE employee) + « Gestion des employés » (FULL owner / MANAGE manager hors attribution du
 * rôle owner / NONE employee). Règles de hiérarchie §3 appliquées explicitement.
 */
class OrganizationMemberPolicy
{
    /**
     * 04_SECURITY_AND_PERMISSIONS.md §3.1 « Membres & rôles » : FULL owner / READ manager /
     * NONE employee. Correction Phase 7 (revue indépendante) : actingRole() !== null incluait
     * par erreur Employee.
     */
    public function viewAny(User $user): bool
    {
        return in_array($this->actingRole($user), [OrganizationRole::Owner, OrganizationRole::Manager], true);
    }

    public function view(User $user, OrganizationMember $member): bool
    {
        return $this->belongsToActiveOrganization($user, $member)
            && in_array($this->actingRole($user), [OrganizationRole::Owner, OrganizationRole::Manager], true);
    }

    public function invite(User $user): bool
    {
        return in_array($this->actingRole($user), [OrganizationRole::Owner, OrganizationRole::Manager], true);
    }

    /**
     * Modification du profil (job_title, etc.) — pas du rôle.
     */
    public function updateProfile(User $user, OrganizationMember $member): bool
    {
        if (! $this->belongsToActiveOrganization($user, $member)) {
            return false;
        }

        return in_array($this->actingRole($user), [OrganizationRole::Owner, OrganizationRole::Manager], true);
    }

    /**
     * Changement de rôle : seul un owner peut le faire, jamais auto-élévation, jamais retirer
     * le rôle owner au dernier owner actif de l'organisation.
     */
    public function updateRole(User $user, OrganizationMember $member, OrganizationRole $newRole): bool
    {
        if (! $this->belongsToActiveOrganization($user, $member)) {
            return false;
        }

        if ($this->actingRole($user) !== OrganizationRole::Owner) {
            return false;
        }

        // Interdiction d'auto-élévation : un owner change son propre rôle vers autre chose que owner
        // uniquement s'il n'est pas le dernier owner actif.
        if ($member->user_id === $user->id && $newRole !== OrganizationRole::Owner) {
            return ! $this->isLastActiveOwner($member);
        }

        if ($member->role === OrganizationRole::Owner && $newRole !== OrganizationRole::Owner) {
            return ! $this->isLastActiveOwner($member);
        }

        return true;
    }

    public function deactivate(User $user, OrganizationMember $member): bool
    {
        if (! $this->belongsToActiveOrganization($user, $member) || $member->status !== 'active') {
            return false;
        }

        $actingRole = $this->actingRole($user);

        if ($member->role === OrganizationRole::Owner) {
            // Seul un autre owner peut désactiver un owner, et jamais le dernier.
            return $actingRole === OrganizationRole::Owner && ! $this->isLastActiveOwner($member);
        }

        return in_array($actingRole, [OrganizationRole::Owner, OrganizationRole::Manager], true);
    }

    /**
     * Symétrique de deactivate() : mêmes acteurs autorisés dans le sens inverse. Réactiver un
     * owner reste réservé à un autre owner (même sensibilité qu'une désactivation d'owner) ;
     * aucune protection "dernier owner" nécessaire ici puisqu'on en ajoute un actif, pas l'inverse.
     * Ne s'applique qu'à un membre réellement `suspended` (un membre déjà actif n'a rien à
     * réactiver ; un membre `removed` relève d'un autre mécanisme, non couvert ici).
     */
    public function reactivate(User $user, OrganizationMember $member): bool
    {
        if (! $this->belongsToActiveOrganization($user, $member) || $member->status !== 'suspended') {
            return false;
        }

        $actingRole = $this->actingRole($user);

        if ($member->role === OrganizationRole::Owner) {
            return $actingRole === OrganizationRole::Owner;
        }

        return in_array($actingRole, [OrganizationRole::Owner, OrganizationRole::Manager], true);
    }

    private function belongsToActiveOrganization(User $user, OrganizationMember $member): bool
    {
        $activeOrganizationId = $user->activeOrganization()?->id;

        return $activeOrganizationId !== null && $activeOrganizationId === $member->organization_id;
    }

    private function actingRole(User $user): ?OrganizationRole
    {
        return $user->roleInActiveOrganization();
    }

    private function isLastActiveOwner(OrganizationMember $member): bool
    {
        if ($member->role !== OrganizationRole::Owner) {
            return false;
        }

        $activeOwnersCount = OrganizationMember::query()
            ->where('organization_id', $member->organization_id)
            ->where('role', OrganizationRole::Owner)
            ->where('status', 'active')
            ->count();

        return $activeOwnersCount <= 1;
    }
}
