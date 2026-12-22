<?php

namespace Database\Factories;

use App\Models\TrialConsumption;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<TrialConsumption>
 */
class TrialConsumptionFactory extends Factory
{
    protected $model = TrialConsumption::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'email' => $this->faker->unique()->safeEmail(),
            'organization_id' => null,
            'source' => 'trial',
            'consumed_at' => now(),
        ];
    }
}
