<?php

namespace App\Http\Requests\Services;

use App\Enums\ServiceIcon;
use App\Enums\ServiceVisibility;
use App\Models\Service;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreServiceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('create', Service::class);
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
            // Retour terrain (2026-12-26) : le prix n'est jamais imposé au catalogue — il est
            // toujours négocié par l'équipe sur chaque demande (jamais affiché au client).
            'default_price' => ['nullable', 'numeric', 'min:0', 'max:9999999999.99'],
            'default_tax_rate' => ['nullable', 'numeric', 'min:0', 'max:100'],
            // Format ISO 4217 (3 lettres majuscules) — ne vérifie pas que le code est
            // effectivement enregistré dans la norme (pas de liste de référence documentée),
            // seulement sa forme.
            'currency' => ['required', 'string', 'regex:/^[A-Z]{3}$/'],
            'estimated_duration_minutes' => ['required', 'integer', 'min:1'],
            'is_active' => ['sometimes', 'boolean'],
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
