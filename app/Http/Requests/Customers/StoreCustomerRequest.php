<?php

namespace App\Http\Requests\Customers;

use App\Models\Customer;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Password;

class StoreCustomerRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('create', Customer::class);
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
            // Portail client (2026-12-23) : optionnel — un client sans mot de passe reste une
            // simple fiche, jamais un compte pouvant se connecter (voir `Customer::hasPortalAccess()`).
            'password' => ['nullable', 'string', Password::min(8)],
            // Décision Phase 4 point 6 : avertissement de doublon non bloquant. Ce champ n'est
            // jamais rempli par l'utilisateur directement — il est positionné par le formulaire
            // de création lorsque l'utilisateur confirme vouloir créer malgré le doublon signalé.
            'confirm_duplicate' => ['sometimes', 'boolean'],
        ];
    }
}
