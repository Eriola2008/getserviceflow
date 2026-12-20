<?php

namespace App\Http\Requests\Services;

use App\Models\Service;
use Illuminate\Foundation\Http\FormRequest;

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
        return [
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:2000'],
            'default_price' => ['required', 'numeric', 'min:0', 'max:9999999999.99'],
            'default_tax_rate' => ['required', 'numeric', 'min:0', 'max:100'],
            // Format ISO 4217 (3 lettres majuscules) — ne vérifie pas que le code est
            // effectivement enregistré dans la norme (pas de liste de référence documentée),
            // seulement sa forme.
            'currency' => ['required', 'string', 'regex:/^[A-Z]{3}$/'],
            'estimated_duration_minutes' => ['required', 'integer', 'min:1'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
