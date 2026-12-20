<?php

namespace Database\Factories;

use App\Enums\ContractFrequency;
use App\Models\Contract;
use App\Models\ContractSchedule;
use App\Models\Organization;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ContractSchedule>
 */
class ContractScheduleFactory extends Factory
{
    protected $model = ContractSchedule::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'organization_id' => Organization::factory(),
            // `contract_id` doit appartenir à la MÊME organisation (contrainte FK composite).
            'contract_id' => fn (array $attributes) => Contract::factory()->state([
                'organization_id' => $attributes['organization_id'],
            ]),
            'frequency' => ContractFrequency::Weekly,
            'recurrence_rule' => ['interval' => 1, 'days_of_week' => [1, 3]],
            'start_date' => now()->toDateString(),
            'end_date' => null,
            'start_time' => '09:00:00',
            'is_active' => true,
        ];
    }

    public function once(string $date): static
    {
        return $this->state(fn (array $attributes) => [
            'frequency' => ContractFrequency::Once,
            'recurrence_rule' => ['date' => $date],
        ]);
    }

    public function monthly(int $dayOfMonth): static
    {
        return $this->state(fn (array $attributes) => [
            'frequency' => ContractFrequency::Monthly,
            'recurrence_rule' => ['interval' => 1, 'day_of_month' => $dayOfMonth],
        ]);
    }

    public function inactive(): static
    {
        return $this->state(fn (array $attributes) => ['is_active' => false]);
    }
}
