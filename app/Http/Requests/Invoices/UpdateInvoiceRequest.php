<?php

namespace App\Http\Requests\Invoices;

use App\Models\Invoice;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Autorisation déléguée au contrôleur (Gate::authorize après résolution manuelle du modèle) :
 * le paramètre de route `{invoice}` n'est jamais lié implicitement, même convention que
 * `UpdateContractRequest` (Phase 6). `customer_id` volontairement non modifiable ici — une facture
 * est ancrée à un client dès sa création, même décision que `customer_id`/`service_id` sur les
 * contrats (aucun besoin métier documenté de la réaffecter).
 */
class UpdateInvoiceRequest extends FormRequest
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
        $organizationId = $this->user()->activeOrganization()?->id;
        $customerId = Invoice::query()->whereKey($this->route('invoice'))->value('customer_id');

        return [
            'appointment_id' => [
                'nullable',
                'integer',
                Rule::exists('appointments', 'id')->where(
                    fn ($query) => $query
                        ->where('organization_id', $organizationId)
                        ->where('customer_id', $customerId)
                        ->where('status', 'completed'),
                ),
            ],
            'contract_id' => [
                'nullable',
                'integer',
                Rule::exists('contracts', 'id')->where(
                    fn ($query) => $query
                        ->where('organization_id', $organizationId)
                        ->where('customer_id', $customerId),
                ),
            ],
            'due_date' => ['nullable', 'date'],
            'currency' => ['required', 'string', 'regex:/^[A-Z]{3}$/'],
            'notes' => ['nullable', 'string', 'max:2000'],

            'items' => ['required', 'array', 'min:1'],
            'items.*.service_id' => [
                'nullable',
                'integer',
                Rule::exists('services', 'id')->where(
                    fn ($query) => $query->where('organization_id', $organizationId),
                ),
            ],
            'items.*.description' => ['required', 'string', 'max:255'],
            'items.*.quantity' => ['required', 'numeric', 'min:0.01', 'max:999999.99'],
            'items.*.unit_price' => ['required', 'numeric', 'min:0', 'max:9999999999.99'],
            'items.*.tax_rate' => ['required', 'numeric', 'min:0', 'max:100'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'appointment_id.exists' => 'This appointment is not completed, does not belong to this customer, or does not exist.',
            'contract_id.exists' => 'This contract does not belong to this customer, or does not exist.',
            'items.min' => 'An invoice must contain at least one line item.',
            'items.*.service_id.exists' => 'This service does not belong to your organization.',
        ];
    }
}
