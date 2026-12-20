<?php

namespace Database\Factories;

use App\Models\Checklist;
use App\Models\ChecklistItem;
use App\Models\Organization;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ChecklistItem>
 */
class ChecklistItemFactory extends Factory
{
    protected $model = ChecklistItem::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'organization_id' => Organization::factory(),
            'checklist_id' => fn (array $attributes) => Checklist::factory()->state([
                'organization_id' => $attributes['organization_id'],
            ]),
            'label' => fake()->sentence(4),
            'position' => 0,
        ];
    }
}
