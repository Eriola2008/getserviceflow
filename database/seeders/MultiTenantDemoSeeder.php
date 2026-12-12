<?php

namespace Database\Seeders;

use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\User;
use Illuminate\Database\Seeder;

/**
 * Seeder de démonstration/vérification manuelle pour l'architecture multi-tenant — deux
 * organisations distinctes, chacune avec un owner, un manager et un employee. Non appelé par
 * DatabaseSeeder par défaut : à exécuter explicitement via
 * `php artisan db:seed --class=MultiTenantDemoSeeder`.
 */
class MultiTenantDemoSeeder extends Seeder
{
    public function run(): void
    {
        foreach (['CleanPro', 'Bright Cleaning'] as $name) {
            $organization = Organization::factory()->create(['name' => $name]);

            foreach (['owner', 'manager', 'employee'] as $role) {
                OrganizationMember::factory()
                    ->{$role}()
                    ->create([
                        'organization_id' => $organization->id,
                        'user_id' => User::factory()->create([
                            'name' => "{$name} {$role}",
                            'email' => strtolower(str_replace(' ', '', $name)).".{$role}@example.test",
                        ])->id,
                    ]);
            }
        }
    }
}
