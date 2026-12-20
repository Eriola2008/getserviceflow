<?php

namespace Database\Factories;

use App\Enums\SubscriptionPlan;
use App\Enums\SubscriptionStatus;
use App\Models\Organization;
use App\Models\Subscription;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Subscription>
 */
class SubscriptionFactory extends Factory
{
    protected $model = Subscription::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'organization_id' => Organization::factory(),
            'paddle_subscription_id' => 'sub_'.$this->faker->unique()->bothify('??########'),
            'paddle_customer_id' => 'ctm_'.$this->faker->unique()->bothify('??########'),
            'status' => SubscriptionStatus::None,
            'plan' => null,
            'price_id' => 'pri_'.$this->faker->bothify('??########'),
            'current_period_end' => null,
            'trial_ends_at' => null,
            'trial_reminder_sent_at' => null,
        ];
    }

    public function trialing(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => SubscriptionStatus::Trialing,
            'plan' => null,
            'trial_ends_at' => now()->addDays(SubscriptionPlan::TRIAL_DAYS),
        ]);
    }

    public function trialExpired(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => SubscriptionStatus::Trialing,
            'plan' => null,
            'trial_ends_at' => now()->subDay(),
        ]);
    }

    public function active(SubscriptionPlan $plan = SubscriptionPlan::Growth): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => SubscriptionStatus::Active,
            'plan' => $plan,
            'current_period_end' => now()->addMonth(),
        ]);
    }
}
