<?php

namespace App\Http\Requests\Invoices;

use App\Models\Invoice;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreInvoiceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('create', Invoice::class);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        // Jamais `organization_id`/`status`/`subtotal`/`tax_amount`/`total_amount` fournis par le
        // client (04_SECURITY_AND_PERMISSIONS.md §3) : toujours dérivés côté serveur — l'organisation
        // de l'utilisateur authentifié, le statut `draft` par défaut, les montants recalculés depuis
        // les lignes (`CalculatesInvoiceTotals`).
        $organizationId = $this->user()->activeOrganization()?->id;
        $customerId = $this->input('customer_id');

        return [
            'customer_id' => [
                'required',
                'integer',
                Rule::exists('customers', 'id')->where(
                    fn ($query) => $query->where('organization_id', $organizationId),
                ),
            ],
            // Référence optionnelle à un rendez-vous terminé ou à un contrat existant
            // (06_BUSINESS_LOGIC.md §10.2) — jamais obligatoire, une facture peut être créée
            // manuellement sans les deux.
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
            'customer_id.exists' => 'This customer does not belong to your organization.',
            'appointment_id.exists' => 'This appointment is not completed, does not belong to this customer, or does not exist.',
            'contract_id.exists' => 'This contract does not belong to this customer, or does not exist.',
            'items.min' => 'An invoice must contain at least one line item.',
            'items.*.service_id.exists' => 'This service does not belong to your organization.',
        ];
    }
}
