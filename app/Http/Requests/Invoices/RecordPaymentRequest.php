<?php

namespace App\Http\Requests\Invoices;

use App\Models\Invoice;
use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Autorisation déléguée au contrôleur (`Gate::authorize('recordPayment', $invoice)`), même
 * convention que `UpdateInvoiceRequest`. `currency` n'est jamais demandé ici — toujours dérivée
 * de la facture par `RecordPayment` (aucune conversion automatique, même décision que la devise
 * contractuelle en Phase 6). 12.2 UI_UX : « le montant ne doit pas dépasser le solde autorisé » —
 * vérifié ici pour le retour immédiat, et revérifié sous verrou par l'Action (le solde a pu changer
 * entre l'affichage du formulaire et la soumission).
 */
class RecordPaymentRequest extends FormRequest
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
        $invoice = Invoice::query()->findOrFail($this->route('invoice'));

        return [
            'amount' => [
                'required',
                'numeric',
                'min:0.01',
                function (string $attribute, mixed $value, Closure $fail) use ($invoice): void {
                    if (bccomp((string) $value, $invoice->balanceDue(), 2) > 0) {
                        $fail('The amount exceeds the remaining balance due.');
                    }
                },
            ],
            'payment_method' => ['required', Rule::in(['cash', 'bank_transfer', 'cheque', 'mobile_money', 'other'])],
            'paid_at' => ['required', 'date', 'before_or_equal:today'],
            'payment_reference' => ['nullable', 'string', 'max:255'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ];
    }
}
