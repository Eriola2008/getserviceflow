<?php

namespace App\Actions\Organizations;

use App\Enums\OrganizationRole;
use App\Enums\SubscriptionPlan;
use App\Enums\SubscriptionStatus;
use App\Models\ActivityLog;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\Subscription;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * 04_SECURITY_AND_PERMISSIONS.md §9 et 02_TECHNICAL_ARCHITECTURE.md §6.1 : seul ce mécanisme
 * attribue le rôle owner — jamais une invitation. Ne permet jamais de rejoindre une organisation
 * existante par identifiant : ce flux crée toujours une organisation neuve.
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
                'description' => "Organisation « {$organization->name} » créée par {$user->name}",
            ]);

            // Essai gratuit automatique de 14 jours, niveau Growth, aucune carte bancaire requise
            // (mission de finalisation, Partie 2.3) — jamais déclenché par un webhook Paddle,
            // contrairement à tous les autres statuts de `Subscription` (voir `SubscriptionStatus`).
            Subscription::create([
                'organization_id' => $organization->id,
                'status' => SubscriptionStatus::Trialing,
                'trial_ends_at' => now()->addDays(SubscriptionPlan::TRIAL_DAYS),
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
