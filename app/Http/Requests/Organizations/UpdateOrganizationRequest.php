<?php

namespace App\Http\Requests\Organizations;

use DateTimeZone;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

/**
 * `country_code`/`city`/`timezone` obligatoires ici aussi (même exigence qu'à la création,
 * `CreateOrganizationRequest`) — une organisation existante créée avant cette exigence (valeurs
 * `NULL`/`UTC` par défaut en base, jamais modifiées rétroactivement ici) devra les renseigner à
 * sa prochaine modification pour continuer à enregistrer ses informations.
 */
class UpdateOrganizationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return Gate::allows('manage-organization');
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'legal_name' => ['nullable', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:30'],
            'address' => ['nullable', 'string', 'max:255'],
            'city' => ['required', 'string', 'max:120'],
            'postal_code' => ['nullable', 'string', 'max:20'],
            'country_code' => ['required', 'string', 'regex:/^[A-Z]{2}$/'],
            'timezone' => ['required', 'string', Rule::in(DateTimeZone::listIdentifiers())],
            // Devise modifiable manuellement par le patron (retour terrain d'Abiola, Partie 6) —
            // voir la note équivalente dans `CreateOrganizationRequest`.
            'currency' => ['required', 'string', 'regex:/^[A-Z]{3}$/'],
            // Lot 8b : coordonnées de réception de paiement, affichées au client sur ses
            // factures — tout optionnel, aucune organisation n'est forcée de les renseigner.
            'payment_mobile_money_number' => ['nullable', 'string', 'max:40'],
            'payment_beneficiary_name' => ['nullable', 'string', 'max:255'],
            'payment_instructions' => ['nullable', 'string', 'max:2000'],
        ];
    }
}
