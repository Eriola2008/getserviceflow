<?php

namespace App\Actions\Organizations;

use App\Models\Organization;
use Illuminate\Support\Facades\DB;

/**
 * Refonte des moyens de réception (2026-12-28) : remplace l'intégralité des lignes
 * `organization_payment_methods` de l'organisation par la liste validée reçue du formulaire —
 * supprimer-et-recréer plutôt que diffuser, la liste reste toujours petite (quelques moyens au
 * maximum), inutile de comparer ligne à ligne.
 */
class SyncOrganizationPaymentMethods
{
    /**
     * @param  array<int, array{type: string, label?: string|null, account_name?: string|null, account_number?: string|null, link_or_email?: string|null, is_active?: bool}>  $methods
     */
    public function handle(Organization $organization, array $methods): void
    {
        DB::transaction(function () use ($organization, $methods): void {
            $organization->paymentMethods()->delete();

            // `array_values()` : les clés reçues (mélange d'index numériques pour les lignes
            // Mobile Money répétables et de clés fixes "bank"/"paypal" pour les lignes uniques,
            // voir `organization/edit.tsx`) ne sont jamais la vraie position d'affichage —
            // toujours une position recalculée ici, jamais la clé brute du tableau reçu.
            foreach (array_values($methods) as $position => $method) {
                $organization->paymentMethods()->create([
                    'type' => $method['type'],
                    'label' => $method['label'] ?? null,
                    'account_name' => $method['account_name'] ?? null,
                    'account_number' => $method['account_number'] ?? null,
                    'link_or_email' => $method['link_or_email'] ?? null,
                    'is_active' => $method['is_active'] ?? true,
                    'position' => $position,
                ]);
            }
        });
    }
}
