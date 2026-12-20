<?php

namespace Database\Factories;

use App\Enums\AppointmentStatus;
use App\Models\Appointment;
use App\Models\Contract;
use App\Models\Customer;
use App\Models\Organization;
use App\Models\Service;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Appointment>
 */
class AppointmentFactory extends Factory
{
    protected $model = Appointment::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $start = now()->addDay()->setTime(9, 0, 0);

        return [
            'organization_id' => Organization::factory(),
            // `customer_id`/`service_id` doivent appartenir à la MÊME organisation (contrainte FK
            // composite) — même recette que ContractFactory (Phase 6).
            'customer_id' => fn (array $attributes) => Customer::factory()->state([
                'organization_id' => $attributes['organization_id'],
            ]),
            'service_id' => fn (array $attributes) => Service::factory()->state([
                'organization_id' => $attributes['organization_id'],
            ]),
            'contract_id' => null,
            'title' => fake()->sentence(3),
            'description' => null,
            'unit_price' => fake()->randomFloat(2, 20, 500),
            'tax_rate' => 20.00,
            'currency' => 'EUR',
            'scheduled_start_at' => $start,
            'scheduled_end_at' => (clone $start)->addHour(),
            'started_at' => null,
            'completed_at' => null,
            'status' => AppointmentStatus::Scheduled,
            'cancellation_reason' => null,
            'rescheduled_to_appointment_id' => null,
            'created_by' => null,
        ];
    }

    /**
     * Intervention ancrée à un contrat existant : reprend son organisation/client/service.
     */
    public function forContract(Contract $contract): static
    {
        return $this->state(fn (array $attributes) => [
            'organization_id' => $contract->organization_id,
            'customer_id' => $contract->customer_id,
            'service_id' => $contract->service_id,
            'contract_id' => $contract->id,
            'unit_price' => $contract->unit_price,
            'tax_rate' => $contract->tax_rate,
            'currency' => $contract->currency,
        ]);
    }

    public function confirmed(): static
    {
        return $this->state(fn (array $attributes) => ['status' => AppointmentStatus::Confirmed]);
    }

    public function inProgress(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => AppointmentStatus::InProgress,
            'started_at' => now(),
        ]);
    }

    public function completed(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => AppointmentStatus::Completed,
            'started_at' => now()->subHour(),
            'completed_at' => now(),
        ]);
    }

    public function cancelled(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => AppointmentStatus::Cancelled,
            'cancellation_reason' => 'Annulé (QA)',
        ]);
    }

    public function noShow(): static
    {
        return $this->state(fn (array $attributes) => ['status' => AppointmentStatus::NoShow]);
    }
}
