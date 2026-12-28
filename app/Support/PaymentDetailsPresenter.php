<?php

namespace App\Support;

use App\Models\Organization;

/**
 * Refonte des moyens de réception (2026-12-28) : source unique pour "qu'est-ce que le client doit
 * voir pour payer cette organisation" — avant cette classe, `ClientAppointmentController` et
 * `ClientInvoiceController` construisaient chacun le même tableau à la main (copié-collé,
 * désynchronisé dès qu'un champ changeait). Ne renvoie que les moyens ACTIFS — jamais un moyen
 * désactivé par l'organisation, même s'il reste configuré en base.
 */
class PaymentDetailsPresenter
{
    /**
     * @return array{hasActiveMethod: bool, cashAccepted: bool, instructions: string|null, methods: array<int, array{type: string, label: string|null, accountName: string|null, accountNumber: string|null, linkOrEmail: string|null}>}
     */
    public static function present(?Organization $organization): array
    {
        if ($organization === null) {
            return [
                'hasActiveMethod' => false,
                'cashAccepted' => false,
                'instructions' => null,
                'methods' => [],
            ];
        }

        $methods = $organization->paymentMethods()
            ->where('is_active', true)
            ->get()
            ->map(fn ($method) => [
                'type' => $method->type,
                'label' => $method->label,
                'accountName' => $method->account_name,
                'accountNumber' => $method->account_number,
                'linkOrEmail' => $method->link_or_email,
            ])
            ->values()
            ->all();

        return [
            'hasActiveMethod' => $organization->hasActivePaymentMethod(),
            'cashAccepted' => (bool) $organization->payment_cash_accepted,
            'instructions' => $organization->payment_instructions,
            'methods' => $methods,
        ];
    }
}
