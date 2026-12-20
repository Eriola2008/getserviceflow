<?php

namespace App\Http\Requests\Contracts;

use App\Enums\ContractFrequency;
use App\Rules\ValidRecurrenceRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Enum;

/**
 * Autorisation déléguée au contrôleur (Gate::authorize après résolution manuelle du modèle) :
 * le paramètre de route `{contract}` n'est jamais lié implicitement (voir ContractController).
 *
 * `customer_id`/`service_id` ne sont volontairement pas modifiables ici : un contrat est ancré à
 * un client et un service dès sa création (décision d'implémentation, aucune règle métier
 * documentée ne prévoit de les changer) — un besoin réel de ré-affectation nécessiterait la
 * création d'un nouveau contrat, cohérent avec la philosophie de non-rétroactivité.
 */
class UpdateContractRequest extends FormRequest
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
            'schedule.end_date.before_or_equal' => 'The schedule end date cannot be later than the contract end date.',
        ];
    }
}
