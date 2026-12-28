<?php

namespace App\Http\Requests\Organizations;

use App\Enums\PaymentCollectionMethod;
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
     * Refonte des moyens de réception (2026-12-28) : `organization/edit.tsx` soumet TOUJOURS
     * une entrée "bank" et une entrée "paypal" (sections fixes du formulaire), même quand le
     * patron les a laissées vides — une ligne sans sa valeur identifiante (IBAN / e-mail-lien)
     * n'est jamais une erreur de validation à corriger, simplement une section non configurée.
     * Filtrée ici, AVANT la validation, plutôt que de faire échouer tout le formulaire
     * (nom/adresse/etc. inclus) pour une section de paiement que le patron n'utilise pas.
     */
    protected function prepareForValidation(): void
    {
        $methods = array_values(array_filter(
            (array) $this->input('payment_methods', []),
            function ($method) {
                $identifyingField = match ($method['type'] ?? null) {
                    'mobile_money', 'bank_transfer' => 'account_number',
                    'paypal' => 'link_or_email',
                    default => null,
                };

                return $identifyingField !== null && filled($method[$identifyingField] ?? null);
            },
        ));

        $this->merge(['payment_methods' => $methods]);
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
            // Refonte des moyens de réception (2026-12-28) : les anciennes colonnes figées
            // une-valeur-par-type sont remplacées par `payment_methods[]` (table enfant, voir
            // `OrganizationPaymentMethod`) — tout optionnel, aucune organisation n'est forcée
            // d'en renseigner. `payment_cash_accepted`/`payment_instructions` restent de simples
            // champs scalaires, jamais déplacés dans la liste. Les lignes incomplètes sont déjà
            // retirées par `prepareForValidation()` ci-dessus — seule la FORME de ce qui reste
            // est vérifiée ici, jamais son caractère obligatoire.
            'payment_cash_accepted' => ['nullable', 'boolean'],
            'payment_collection_method' => ['nullable', Rule::enum(PaymentCollectionMethod::class)],
            'payment_instructions' => ['nullable', 'string', 'max:2000'],
            'payment_methods' => ['array'],
            'payment_methods.*.type' => ['required', Rule::in(['mobile_money', 'bank_transfer', 'paypal'])],
            'payment_methods.*.label' => ['nullable', 'string', 'max:60'],
            'payment_methods.*.account_name' => ['nullable', 'string', 'max:255'],
            'payment_methods.*.account_number' => ['nullable', 'string', 'max:60'],
            'payment_methods.*.link_or_email' => ['nullable', 'string', 'max:255'],
            'payment_methods.*.is_active' => ['nullable', 'boolean'],
        ];
    }
}
