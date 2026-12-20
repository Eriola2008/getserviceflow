<?php

namespace Database\Factories;

use App\Models\Appointment;
use App\Models\AppointmentReport;
use App\Models\Organization;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<AppointmentReport>
 */
class AppointmentReportFactory extends Factory
{
    protected $model = AppointmentReport::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'organization_id' => Organization::factory(),
            'appointment_id' => fn (array $attributes) => Appointment::factory()->state([
                'organization_id' => $attributes['organization_id'],
                'status' => 'completed',
            ]),
            'checklist_id' => null,
            'corrects_report_id' => null,
            'submitted_by' => null,
            'notes' => fake()->sentence(),
            'checklist_snapshot' => null,
            'checklist_answers' => null,
            'submitted_at' => now(),
        ];
    }

    public function withChecklist(array $items): static
    {
        return $this->state(fn (array $attributes) => [
            'checklist_snapshot' => $items,
            'checklist_answers' => collect($items)->map(fn (array $item) => [
                'checklist_item_id' => $item['id'],
                'checked' => true,
                'comment' => null,
            ])->values()->all(),
        ]);
    }
}
