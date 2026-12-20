<?php

namespace App\Policies;

use App\Enums\InvoiceStatus;
use App\Enums\OrganizationRole;
use App\Models\Invoice;
use App\Models\User;

/**
 * 04_SECURITY_AND_PERMISSIONS.md §3.1 « Gestion des factures » : FULL owner / FULL manager /
 * NONE employee — aucun accès employee, y compris en lecture (même patron que `ContractPolicy`).
 * `update`/`delete` bornés au statut `draft` (06_BUSINESS_LOGIC.md §10.3 : « une facture émise ne
 * doit pas être modifiée silencieusement » / §10.1 : « ne doit pas pouvoir être supprimée comme
 * un simple brouillon »). `updateStatus` couvre émission/envoi/annulation ; la légalité de la
 * transition elle-même reste vérifiée par l'Action, pas ici.
 */
class InvoicePolicy
{
    public function viewAny(User $user): bool
    {
        return $this->isOwnerOrManager($user);
    }

    public function view(User $user, Invoice $invoice): bool
    {
        return $this->belongsToActiveOrganization($user, $invoice) && $this->isOwnerOrManager($user);
    }

    public function create(User $user): bool
    {
        return $this->isOwnerOrManager($user);
    }

    public function update(User $user, Invoice $invoice): bool
    {
        return $this->belongsToActiveOrganization($user, $invoice)
            && $this->isOwnerOrManager($user)
            && $invoice->status === InvoiceStatus::Draft;
    }

    public function delete(User $user, Invoice $invoice): bool
    {
        return $this->belongsToActiveOrganization($user, $invoice)
            && $this->isOwnerOrManager($user)
            && $invoice->status === InvoiceStatus::Draft;
    }

    public function updateStatus(User $user, Invoice $invoice): bool
    {
        return $this->belongsToActiveOrganization($user, $invoice) && $this->isOwnerOrManager($user);
    }

    public function recordPayment(User $user, Invoice $invoice): bool
    {
        return $this->belongsToActiveOrganization($user, $invoice)
            && $this->isOwnerOrManager($user)
            && in_array($invoice->status, [InvoiceStatus::Issued, InvoiceStatus::Sent], true);
    }

    private function isOwnerOrManager(User $user): bool
    {
        return in_array($user->roleInActiveOrganization(), [OrganizationRole::Owner, OrganizationRole::Manager], true);
    }

    private function belongsToActiveOrganization(User $user, Invoice $invoice): bool
    {
        $activeOrganizationId = $user->activeOrganization()?->id;

        return $activeOrganizationId !== null && $activeOrganizationId === $invoice->organization_id;
    }
}
