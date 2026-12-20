<?php

namespace Database\Factories;

use App\Models\Customer;
use App\Models\Invoice;
use App\Models\Organization;
use App\Models\Payment;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Payment>
 */
class PaymentFactory extends Factory
{
    protected $model = Payment::class;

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
            'invoice_id' => fn (array $attributes) => Invoice::factory()->issued()->state([
                'organization_id' => $attributes['organization_id'],
                'customer_id' => $attributes['customer_id'],
            ]),
            'payment_reference' => null,
            'amount' => fake()->randomFloat(2, 10, 500),
            'currency' => 'EUR',
            'payment_method' => 'bank_transfer',
            'paid_at' => now(),
            'received_by' => null,
            'notes' => null,
        ];
    }
}
