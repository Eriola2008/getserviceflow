<?php

namespace App\Http\Requests\Appointments;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AssignAppointmentRequest extends FormRequest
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

        return [
            'organization_member_id' => [
                'required',
                'integer',
                Rule::exists('organization_members', 'id')->where(
                    fn ($query) => $query->where('organization_id', $organizationId)->where('status', 'active'),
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
            'organization_member_id.exists' => 'This team member does not belong to your organization or is not active.',
        ];
    }
}
