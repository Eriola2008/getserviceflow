<?php

namespace Database\Factories;

use App\Enums\InvoiceStatus;
use App\Models\Customer;
use App\Models\Invoice;
use App\Models\Organization;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Invoice>
 */
class InvoiceFactory extends Factory
{
    protected $model = Invoice::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'organization_id' => Organization::factory(),
            'customer_id' => fn (array $attributes) => Customer::factory()->state([
                'organization_id' => $attributes['organization_id'],
            ]),
            'appointment_id' => null,
            'contract_id' => null,
            'invoice_number' => null,
            'status' => InvoiceStatus::Draft,
            'issue_date' => null,
            'due_date' => null,
            'subtotal' => 100,
            'tax_amount' => 20,
            'total_amount' => 120,
            'currency' => 'EUR',
            'notes' => null,
            'created_by' => null,
            'issued_at' => null,
            'sent_at' => null,
        ];
    }

    public function issued(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => InvoiceStatus::Issued,
            'invoice_number' => 'FACT-'.now()->year.'-'.fake()->unique()->numberBetween(1, 9999),
            'issue_date' => now()->toDateString(),
            'issued_at' => now(),
        ]);
    }

    public function paid(): static
    {
        return $this->issued()->state(fn (array $attributes) => ['status' => InvoiceStatus::Paid]);
    }

    public function cancelled(): static
    {
        return $this->state(fn (array $attributes) => ['status' => InvoiceStatus::Cancelled]);
    }
}
