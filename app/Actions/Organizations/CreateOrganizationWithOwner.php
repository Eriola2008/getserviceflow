<?php

namespace App\Actions\Organizations;

use App\Enums\OrganizationRole;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Action réutilisable préparant l'architecture pour une future inscription auto-créatrice
 * d'organisation (Décision 1 — non câblée sur le flux Fortify actuel, réservée à la Phase 3
 * du roadmap). Utilisée dès maintenant par les seeders/factories/tests de cette phase.
 *
 * Attribue automatiquement le rôle OWNER au premier utilisateur de l'organisation créée.
 */
class CreateOrganizationWithOwner
{
    /**
     * @param  array<string, mixed>  $attributes
     */
    public function handle(User $owner, array $attributes): Organization
    {
        return DB::transaction(function () use ($owner, $attributes) {
            $organization = Organization::create([
                ...$attributes,
                'slug' => $attributes['slug'] ?? Str::slug($attributes['name']).'-'.Str::lower(Str::random(6)),
                'status' => $attributes['status'] ?? 'active',
            ]);

            OrganizationMember::create([
                'organization_id' => $organization->id,
                'user_id' => $owner->id,
                'role' => OrganizationRole::Owner,
                'status' => 'active',
                'joined_at' => now(),
            ]);

            return $organization;
        });
    }
}
