<?php

namespace App\Http\Requests\Services;

use Illuminate\Foundation\Http\FormRequest;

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
        return [
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:2000'],
            'default_price' => ['required', 'numeric', 'min:0', 'max:9999999999.99'],
            'default_tax_rate' => ['required', 'numeric', 'min:0', 'max:100'],
            'currency' => ['required', 'string', 'regex:/^[A-Z]{3}$/'],
            'estimated_duration_minutes' => ['required', 'integer', 'min:1'],
        ];
    }
}
