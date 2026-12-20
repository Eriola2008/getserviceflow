<?php

namespace App\Http\Requests\Appointments;

use App\Rules\ValidChecklistAnswers;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * `authorize()` renvoie `true` : la Policy (`AppointmentReportPolicy::create`) a besoin de
 * l'intervention résolue manuellement par le contrôleur, jamais d'une liaison de route implicite
 * (même convention que `StoreAppointmentPhotoRequest`).
 */
class StoreAppointmentReportRequest extends FormRequest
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
        $organizationId = $this->user()->activeOrganization()?->id;
        $appointmentId = (int) $this->route('appointment');

        return [
            'checklist_id' => [
                'nullable',
                'integer',
                Rule::exists('checklists', 'id')->where(
                    fn ($query) => $query->where('organization_id', $organizationId)->where('is_active', true),
                ),
            ],
            'notes' => ['nullable', 'string', 'max:5000'],
            'checklist_answers' => [
                'present',
                'array',
                new ValidChecklistAnswers($this->filled('checklist_id') ? (int) $this->input('checklist_id') : null),
            ],
            'corrects_report_id' => [
                'nullable',
                'integer',
                Rule::exists('appointment_reports', 'id')->where(
                    fn ($query) => $query->where('organization_id', $organizationId)->where('appointment_id', $appointmentId),
                ),
            ],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'checklist_id.exists' => 'This checklist does not exist, does not belong to your organization, or is deactivated.',
            'corrects_report_id.exists' => 'The report being corrected does not exist or does not belong to this appointment.',
        ];
    }
}
