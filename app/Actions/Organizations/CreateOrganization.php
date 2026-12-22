<?php

namespace App\Actions\Organizations;

use App\Enums\OrganizationRole;
use App\Models\ActivityLog;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * 04_SECURITY_AND_PERMISSIONS.md §9 et 02_TECHNICAL_ARCHITECTURE.md §6.1 : seul ce mécanisme
 * attribue le rôle owner — jamais une invitation. Ne permet jamais de rejoindre une organisation
 * existante par identifiant : ce flux crée toujours une organisation neuve.
 *
 * Correction explicite (audit permissions, Partie 2.1) : NE crée plus d'abonnement — l'organisation
 * créée ici n'a volontairement aucune ligne `Subscription` tant que l'owner n'a pas choisi sa
 * formule (`StartOrganizationSubscription`, étape obligatoire suivante du parcours d'inscription,
 * voir `SubscriptionPlanSelectionController`). Avant cette mission, un essai Growth de 14 jours
 * était démarré automatiquement ici, sans choix ni vérification d'éligibilité par personne.
 */
class CreateOrganization
{
    /**
     * @param  array{name: string, email: string, phone?: string|null, address?: string|null, city: string, postal_code?: string|null, country_code: string, timezone: string}  $attributes
     */
    public function handle(User $user, array $attributes): Organization
    {
        return DB::transaction(function () use ($user, $attributes) {
            $organization = Organization::create([
                ...$attributes,
                'slug' => $this->uniqueSlug($attributes['name']),
                'status' => 'active',
            ]);

            OrganizationMember::create([
                'organization_id' => $organization->id,
                'user_id' => $user->id,
                'role' => OrganizationRole::Owner,
                'status' => 'active',
                'joined_at' => now(),
            ]);

            ActivityLog::create([
                'organization_id' => $organization->id,
                'user_id' => $user->id,
                'action' => 'organization.created',
                'subject_type' => Organization::class,
                'subject_id' => $organization->id,
                'description' => "Organization \"{$organization->name}\" created by {$user->name}",
            ]);

            return $organization;
        });
    }

    private function uniqueSlug(string $name): string
    {
        $base = Str::slug($name) ?: 'organisation';
        $slug = $base;
        $suffix = 1;

        while (Organization::withTrashed()->where('slug', $slug)->exists()) {
            $suffix++;
            $slug = "{$base}-{$suffix}";
        }

        return $slug;
    }
}
