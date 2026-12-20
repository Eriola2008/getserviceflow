<?php

namespace Database\Factories;

use App\Models\Appointment;
use App\Models\AppointmentStatusHistory;
use App\Models\Organization;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<AppointmentStatusHistory>
 */
class AppointmentStatusHistoryFactory extends Factory
{
    protected $model = AppointmentStatusHistory::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'organization_id' => Organization::factory(),
            'appointment_id' => fn (array $attributes) => Appointment::factory()->state([
                'organization_id' => $attributes['organization_id'],
            ]),
            'old_status' => null,
            'new_status' => 'scheduled',
            'changed_by' => null,
            'comment' => null,
        ];
    }
}
