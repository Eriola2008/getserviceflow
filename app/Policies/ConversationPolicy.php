<?php

namespace App\Policies;

use App\Enums\OrganizationRole;
use App\Models\Appointment;
use App\Models\Conversation;
use App\Models\Customer;
use App\Models\OrganizationMember;
use App\Models\User;

/**
 * Côté staff (`User`) uniquement — le côté client (garde `customer`) n'a pas de Policy ici, même
 * convention que le reste de l'app (`ClientMessagesController`, etc.) : les contrôleurs `Client\*`
 * scopent toujours manuellement via `$customer->conversations()`/relations, jamais via une Policy
 * qui type-hinte `User`.
 */
class ConversationPolicy
{
    public function viewAny(User $user): bool
    {
        return $this->hasAnyRole($user);
    }

    public function view(User $user, Conversation $conversation): bool
    {
        if (! $this->belongsToActiveOrganization($user, $conversation->organization_id)) {
            return false;
        }

        if ($this->isOwnerOrManager($user)) {
            return true;
        }

        return $this->memberIdFor($user, $conversation->organization_id) === $conversation->organization_member_id;
    }

    /**
     * Peut-il écrire à CE client précis ? owner/manager : toujours, tant que le client appartient
     * à l'organisation active. employé : seulement s'il a déjà été affecté à au moins une mission
     * de ce client — jamais un accès libre à tout le portefeuille clients, même restriction que
     * partout ailleurs dans l'app (`AppointmentPolicy::isAssignedEmployee()`).
     */
    public function createFor(User $user, Customer $customer): bool
    {
        $activeOrganizationId = $user->activeOrganization()?->id;

        if ($activeOrganizationId === null || $activeOrganizationId !== $customer->organization_id) {
            return false;
        }

        if ($this->isOwnerOrManager($user)) {
            return true;
        }

        $memberId = $this->memberIdFor($user, $activeOrganizationId);

        if ($memberId === null) {
            return false;
        }

        return Appointment::query()
            ->where('customer_id', $customer->id)
            ->whereHas('assignments', fn ($query) => $query->where('organization_member_id', $memberId))
            ->exists();
    }

    private function isOwnerOrManager(User $user): bool
    {
        return in_array($user->roleInActiveOrganization(), [OrganizationRole::Owner, OrganizationRole::Manager], true);
    }

    private function hasAnyRole(User $user): bool
    {
        return in_array(
            $user->roleInActiveOrganization(),
            [OrganizationRole::Owner, OrganizationRole::Manager, OrganizationRole::Employee],
            true,
        );
    }

    private function belongsToActiveOrganization(User $user, int $organizationId): bool
    {
        return $user->activeOrganization()?->id === $organizationId;
    }

    private function memberIdFor(User $user, int $organizationId): ?int
    {
        return OrganizationMember::query()
            ->where('organization_id', $organizationId)
            ->where('user_id', $user->id)
            ->where('status', 'active')
            ->value('id');
    }
}
