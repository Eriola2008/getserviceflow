<?php

namespace Database\Factories;

use App\Enums\ContractStatus;
use App\Models\Contract;
use App\Models\Customer;
use App\Models\Organization;
use App\Models\Service;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Contract>
 */
class ContractFactory extends Factory
{
    protected $model = Contract::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'organization_id' => Organization::factory(),
            // `customer_id`/`service_id` doivent appartenir à la MÊME organisation que le contrat
            // (contrainte FK composite PostgreSQL) : jamais `Customer::factory()`/`Service::factory()`
            // seuls, qui créeraient chacun leur propre organisation indépendante.
            'customer_id' => fn (array $attributes) => Customer::factory()->state([
                'organization_id' => $attributes['organization_id'],
            ]),
            'service_id' => fn (array $attributes) => Service::factory()->state([
                'organization_id' => $attributes['organization_id'],
            ]),
            'title' => fake()->sentence(3),
            'unit_price' => fake()->randomFloat(2, 20, 500),
            'tax_rate' => 20.00,
            'currency' => 'EUR',
            'status' => ContractStatus::Active,
            'start_date' => now()->toDateString(),
            'end_date' => null,
            'notes' => null,
        ];
    }

    public function paused(): static
    {
        return $this->state(fn (array $attributes) => ['status' => ContractStatus::Paused]);
    }

    public function ended(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => ContractStatus::Ended,
            'end_date' => now()->toDateString(),
        ]);
    }

    public function cancelled(): static
    {
        return $this->state(fn (array $attributes) => ['status' => ContractStatus::Cancelled]);
    }
}
