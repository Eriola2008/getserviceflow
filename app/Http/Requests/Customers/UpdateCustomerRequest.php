<?php

namespace App\Http\Requests\Customers;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Password;

/**
 * Autorisation déléguée au contrôleur (Gate::authorize après résolution manuelle du modèle) :
 * le paramètre de route `{customer}` n'est jamais lié implicitement (voir CustomerController),
 * donc `$this->route('customer')` ne serait qu'un identifiant brut ici, pas un modèle résolu.
 */
class UpdateCustomerRequest extends FormRequest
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
            'email' => ['nullable', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:30'],
            'address' => ['nullable', 'string', 'max:255'],
            'notes' => ['nullable', 'string', 'max:2000'],
            'photo_consent' => ['sometimes', 'boolean'],
            // Portail client (2026-12-23) : laisser ce champ vide ne touche jamais au mot de
            // passe existant (voir CustomerController::update()) — ce n'est jamais interprété
            // comme "retirer l'accès".
            'password' => ['nullable', 'string', Password::min(8)],
            'confirm_duplicate' => ['sometimes', 'boolean'],
        ];
    }
}
