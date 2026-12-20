<?php

namespace Database\Factories;

use App\Models\Appointment;
use App\Models\AppointmentPhoto;
use App\Models\Organization;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<AppointmentPhoto>
 */
class AppointmentPhotoFactory extends Factory
{
    protected $model = AppointmentPhoto::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'organization_id' => Organization::factory(),
            // `appointment_id` doit appartenir à la MÊME organisation (contrainte FK composite) —
            // même recette que les autres factories Phase 7.
            'appointment_id' => fn (array $attributes) => Appointment::factory()->state([
                'organization_id' => $attributes['organization_id'],
            ]),
            'uploaded_by' => null,
            'disk' => 'local',
            'path' => 'appointments/test/'.Str::uuid().'.jpg',
            'original_filename' => 'photo.jpg',
            'mime_type' => 'image/jpeg',
            'size_bytes' => fake()->numberBetween(1_000, 2_000_000),
        ];
    }
}
