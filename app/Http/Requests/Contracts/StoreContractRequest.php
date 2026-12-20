<?php

namespace App\Http\Requests\Contracts;

use App\Enums\ContractFrequency;
use App\Models\Contract;
use App\Rules\ValidRecurrenceRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Enum;

class StoreContractRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('create', Contract::class);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        // Jamais `organization_id` fourni par le client (04_SECURITY_AND_PERMISSIONS.md §3) :
        // toujours dérivé de l'organisation active de l'utilisateur authentifié, serveur uniquement.
        $organizationId = $this->user()->activeOrganization()?->id;

        return [
            'customer_id' => [
                'required',
                'integer',
                Rule::exists('customers', 'id')->where(
                    fn ($query) => $query->where('organization_id', $organizationId),
                ),
            ],
            // Le service doit être actif (06_BUSINESS_LOGIC.md §6.3/§6.4) : un service désactivé
            // ne peut pas être sélectionné pour un nouveau contrat.
            'service_id' => [
                'required',
                'integer',
                Rule::exists('services', 'id')->where(
                    fn ($query) => $query->where('organization_id', $organizationId)->where('is_active', true),
                ),
            ],
            'title' => ['required', 'string', 'max:255'],
            'unit_price' => ['required', 'numeric', 'min:0', 'max:9999999999.99'],
            'tax_rate' => ['required', 'numeric', 'min:0', 'max:100'],
            'currency' => ['required', 'string', 'regex:/^[A-Z]{3}$/'],
            'start_date' => ['required', 'date'],
            'end_date' => ['nullable', 'date', 'after_or_equal:start_date'],
            'notes' => ['nullable', 'string', 'max:2000'],

            'schedule.frequency' => ['required', new Enum(ContractFrequency::class)],
            'schedule.recurrence_rule' => [
                'required',
                'array',
                new ValidRecurrenceRule($this->input('schedule.frequency')),
            ],
            'schedule.start_date' => ['required', 'date', 'after_or_equal:start_date'],
            // `before_or_equal:end_date` n'est ajoutée que si `end_date` est effectivement
            // renseignée : Laravel ne traite pas un champ de comparaison absent/null comme
            // « aucune borne », la règle échouerait systématiquement sinon (vérifié empiriquement).
            'schedule.end_date' => array_filter([
                'nullable',
                'date',
                'after_or_equal:schedule.start_date',
                $this->filled('end_date') ? 'before_or_equal:end_date' : null,
            ]),
            'schedule.start_time' => ['required', 'date_format:H:i'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'customer_id.exists' => 'This customer does not belong to your organization.',
            'service_id.exists' => 'This service does not exist, does not belong to your organization, or is deactivated.',
            'schedule.end_date.before_or_equal' => 'The schedule end date cannot be later than the contract end date.',
        ];
    }
}
