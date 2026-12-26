<?php

namespace App\Http\Requests\Services;

use App\Enums\ServiceIcon;
use App\Enums\ServiceVisibility;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Autorisation déléguée au contrôleur (Gate::authorize après résolution manuelle du modèle) :
 * le paramètre de route `{service}` n'est jamais lié implicitement (voir ServiceController),
 * donc `$this->route('service')` ne serait qu'un identifiant brut ici, pas un modèle résolu.
 */
class UpdateServiceRequest extends FormRequest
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
            'description' => ['nullable', 'string', 'max:2000'],
            'default_price' => ['nullable', 'numeric', 'min:0', 'max:9999999999.99'],
            'default_tax_rate' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'currency' => ['required', 'string', 'regex:/^[A-Z]{3}$/'],
            'estimated_duration_minutes' => ['required', 'integer', 'min:1'],
            'icon' => ['nullable', 'string', Rule::enum(ServiceIcon::class)],
            'visibility' => ['required', Rule::enum(ServiceVisibility::class)],
            'customer_ids' => ['required_if:visibility,specific', 'array'],
            'customer_ids.*' => [
                'integer',
                Rule::exists('customers', 'id')->where(fn ($query) => $query->where('organization_id', $organizationId)),
            ],
        ];
    }
}
