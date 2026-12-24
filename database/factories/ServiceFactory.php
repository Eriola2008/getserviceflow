<?php

namespace Database\Factories;

use App\Models\Customer;
use App\Models\Organization;
use App\Models\Service;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Service>
 */
class ServiceFactory extends Factory
{
    protected $model = Service::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'organization_id' => Organization::factory(),
            'name' => fake()->words(3, true),
            'description' => fake()->sentence(),
            'default_price' => fake()->randomFloat(2, 20, 500),
            'default_tax_rate' => 20.00,
            'currency' => 'EUR',
            'estimated_duration_minutes' => fake()->numberBetween(30, 240),
            'is_active' => true,
        ];
    }

    public function inactive(): static
    {
        return $this->state(fn (array $attributes) => ['is_active' => false]);
    }

    public function specificTo(Customer ...$customers): static
    {
        return $this->state(['visibility' => 'specific'])
            ->afterCreating(function (Service $service) use ($customers) {
                $service->customers()->sync(
                    collect($customers)->mapWithKeys(fn ($customer) => [
                        $customer->id => ['organization_id' => $service->organization_id],
                    ]),
                );
            });
    }
}
