<?php

namespace Database\Factories;

use App\Enums\CustomerStatus;
use App\Models\Customer;
use App\Models\Organization;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Customer>
 */
class CustomerFactory extends Factory
{
    protected $model = Customer::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'organization_id' => Organization::factory(),
            'customer_number' => 'CL-'.str_pad((string) fake()->unique()->randomNumber(5, true), 4, '0', STR_PAD_LEFT),
            'name' => fake()->company(),
            'email' => fake()->unique()->companyEmail(),
            'phone' => fake()->phoneNumber(),
            'address' => fake()->streetAddress(),
            'notes' => null,
            'status' => CustomerStatus::Active,
        ];
    }

    public function archived(): static
    {
        return $this->state(fn (array $attributes) => ['status' => CustomerStatus::Archived]);
    }
}
