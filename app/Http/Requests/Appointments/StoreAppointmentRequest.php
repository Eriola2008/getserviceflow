<?php

namespace App\Http\Requests\Appointments;

use App\Models\Appointment;
use App\Models\Contract;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class StoreAppointmentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('create', Appointment::class);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $organizationId = $this->user()->activeOrganization()?->id;

        return [
            // 06_BUSINESS_LOGIC.md §7.2 : client/service doivent appartenir à l'organisation
            // active, le service doit être actif — même garde que StoreContractRequest (Phase 6).
            'customer_id' => [
                'required',
                'integer',
                Rule::exists('customers', 'id')->where(fn ($query) => $query->where('organization_id', $organizationId)),
            ],
            'service_id' => [
                'required',
                'integer',
                Rule::exists('services', 'id')->where(
                    fn ($query) => $query->where('organization_id', $organizationId)->where('is_active', true),
                ),
            ],
            // Contrat optionnel (intervention ponctuelle si absent) — doit être actif : un contrat
            // en pause/terminé/annulé ne peut pas produire de nouvelle intervention manuelle non
            // plus que par génération automatique (06_BUSINESS_LOGIC.md §6.6/§6.8).
            'contract_id' => [
                'nullable',
                'integer',
                Rule::exists('contracts', 'id')->where(
                    fn ($query) => $query->where('organization_id', $organizationId)->where('status', 'active'),
                ),
            ],
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:2000'],
            'address' => ['nullable', 'string', 'max:255'],
            'scheduled_start_at' => ['required', 'date'],
            // MVP (retour terrain d'Abiola) : une seule employée à la création d'une mission,
            // jamais toute l'équipe sélectionnée automatiquement. Le schéma reste many-to-many
            // (`appointment_assignments`) — un manager peut toujours en affecter d'autres après
            // coup via `appointments.assign`, cette limite ne porte que sur la création.
            'organization_member_ids' => ['sometimes', 'array', 'max:1'],
            'organization_member_ids.*' => [
                'integer',
                Rule::exists('organization_members', 'id')->where(
                    fn ($query) => $query->where('organization_id', $organizationId)->where('status', 'active'),
                ),
            ],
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
            'contract_id.exists' => 'This contract does not exist, does not belong to your organization, or is not active.',
            'organization_member_ids.*.exists' => 'One of the selected team members does not belong to your organization or is not active.',
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator) {
            $contractId = $this->input('contract_id');

            if ($contractId === null) {
                return;
            }

            $contract = Contract::find($contractId);

            if ($contract === null) {
                return; // déjà signalé par la règle `exists` ci-dessus
            }

            // Quand un contrat est sélectionné, client et service doivent correspondre exactement
            // aux siens : évite une incohérence (ex. contrat du client A soumis avec le client B).
            if ((int) $this->input('customer_id') !== $contract->customer_id) {
                $validator->errors()->add('customer_id', 'The customer does not match the selected contract.');
            }

            if ((int) $this->input('service_id') !== $contract->service_id) {
                $validator->errors()->add('service_id', 'The service does not match the selected contract.');
            }
        });
    }
}
