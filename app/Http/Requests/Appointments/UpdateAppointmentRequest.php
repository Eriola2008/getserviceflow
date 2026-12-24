<?php

namespace App\Http\Requests\Appointments;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Autorisation déléguée au contrôleur (Gate::authorize après résolution manuelle), même convention
 * que `UpdateContractRequest` (Phase 6).
 *
 * Ne couvre PAS `scheduled_start_at`/`scheduled_end_at` : déplacer un rendez-vous est une
 * « opération contrôlée » distincte (06_BUSINESS_LOGIC.md §7.8 — reprogrammation), jamais une
 * simple modification de champ. Voir `RescheduleAppointmentRequest`.
 */
class UpdateAppointmentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:2000'],
            'address' => ['nullable', 'string', 'max:255'],
        ];
    }
}
