<?php

namespace Database\Factories;

use App\Models\Invoice;
use App\Models\InvoiceItem;
use App\Models\Organization;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<InvoiceItem>
 */
class InvoiceItemFactory extends Factory
{
    protected $model = InvoiceItem::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $quantity = 1;
        $unitPrice = fake()->randomFloat(2, 20, 500);

        return [
            'organization_id' => Organization::factory(),
            'invoice_id' => fn (array $attributes) => Invoice::factory()->state([
                'organization_id' => $attributes['organization_id'],
            ]),
            'service_id' => null,
            'description' => fake()->sentence(3),
            'quantity' => $quantity,
            'unit_price' => $unitPrice,
            'tax_rate' => 20,
            'line_total' => $quantity * $unitPrice,
            'position' => 0,
        ];
    }
}
