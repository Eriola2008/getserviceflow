<?php

namespace Database\Factories;

use App\Enums\InvitationStatus;
use App\Enums\OrganizationRole;
use App\Models\Organization;
use App\Models\OrganizationInvitation;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<OrganizationInvitation>
 */
class OrganizationInvitationFactory extends Factory
{
    protected $model = OrganizationInvitation::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'organization_id' => Organization::factory(),
            'email' => fake()->unique()->safeEmail(),
            'role' => OrganizationRole::Employee,
            'invited_by' => User::factory(),
            'token_hash' => hash('sha256', Str::random(40)),
            'status' => InvitationStatus::Pending,
            'expires_at' => now()->addDays(7),
        ];
    }

    /**
     * Fixe le hash à partir d'un token en clair connu, pour les tests qui doivent ensuite
     * accepter l'invitation via ce même token.
     */
    public function withPlainToken(string $plainToken): static
    {
        return $this->state(['token_hash' => hash('sha256', $plainToken)]);
    }

    public function manager(): static
    {
        return $this->state(['role' => OrganizationRole::Manager]);
    }

    public function accepted(): static
    {
        return $this->state(fn () => [
            'status' => InvitationStatus::Accepted,
            'accepted_at' => now(),
        ]);
    }

    public function revoked(): static
    {
        return $this->state(['status' => InvitationStatus::Revoked]);
    }

    public function expired(): static
    {
        return $this->state(fn () => [
            'status' => InvitationStatus::Pending,
            'expires_at' => now()->subDay(),
        ]);
    }
}
