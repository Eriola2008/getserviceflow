<?php

namespace Database\Factories;

use App\Models\Appointment;
use App\Models\AppointmentAssignment;
use App\Models\Organization;
use App\Models\OrganizationMember;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<AppointmentAssignment>
 */
class AppointmentAssignmentFactory extends Factory
{
    protected $model = AppointmentAssignment::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'organization_id' => Organization::factory(),
            // `appointment_id`/`organization_member_id` doivent appartenir à la MÊME organisation
            // (contrainte FK composite).
            'appointment_id' => fn (array $attributes) => Appointment::factory()->state([
                'organization_id' => $attributes['organization_id'],
            ]),
            'organization_member_id' => fn (array $attributes) => OrganizationMember::factory()->state([
                'organization_id' => $attributes['organization_id'],
            ]),
            'assigned_at' => now(),
        ];
    }
}
