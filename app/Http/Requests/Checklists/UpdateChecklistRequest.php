<?php

namespace App\Http\Requests\Checklists;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Autorisation déléguée au contrôleur — même convention que `UpdateServiceRequest`.
 */
class UpdateChecklistRequest extends FormRequest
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
            'name' => ['required', 'string', 'max:255'],
            'service_id' => [
                'nullable',
                'integer',
                Rule::exists('services', 'id')->where(fn ($query) => $query->where('organization_id', $organizationId)),
            ],
            'items' => ['required', 'array', 'min:1'],
            'items.*.label' => ['required', 'string', 'max:255'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'service_id.exists' => 'This service does not belong to your organization.',
            'items.min' => 'A checklist must contain at least one item.',
        ];
    }
}
