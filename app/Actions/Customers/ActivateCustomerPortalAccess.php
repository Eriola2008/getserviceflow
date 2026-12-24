<?php

namespace App\Actions\Customers;

use App\Exceptions\Customers\CustomerEmailAlreadyActiveException;
use App\Exceptions\Customers\InvalidCustomerInvitationException;
use App\Models\ActivityLog;
use App\Models\Customer;
use App\Support\TenantContext;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

/**
 * Point d'arrivée public du lien d'invitation (`/client/invitations/{token}`) : la personne qui
 * clique n'a pas encore de session/contexte tenant à résoudre, exactement comme
 * `AcceptOrganizationInvitation` — mêmes précautions (verrouillage de ligne dans une
 * transaction, résolution hors scope via `TenantContext::runAsSystem()`).
 */
class ActivateCustomerPortalAccess
{
    public function __construct(private readonly TenantContext $tenantContext) {}

    public function handle(string $plainToken, string $password): Customer
    {
        return DB::transaction(function () use ($plainToken, $password) {
            $customer = $this->lockValidInvitation($plainToken);

            // Défense en profondeur : revérifié ici au cas où un autre compte de la même
            // organisation aurait obtenu l'accès entre l'envoi de CETTE invitation et le clic.
            if ($this->emailUsedByAnotherActiveAccount($customer)) {
                throw new CustomerEmailAlreadyActiveException;
            }

            $customer->forceFill([
                'password' => Hash::make($password),
                // Jeton à usage unique : en l'effaçant immédiatement, un second clic sur le même
                // lien (ou une tentative de rejeu) ne retrouve plus aucune ligne par ce hash.
                'invitation_token_hash' => null,
                'invitation_expires_at' => null,
            ])->save();

            ActivityLog::create([
                'organization_id' => $customer->organization_id,
                'user_id' => null,
                'action' => 'customer.portal_activated',
                'subject_type' => Customer::class,
                'subject_id' => $customer->id,
                'description' => "Customer \"{$customer->name}\" ({$customer->customer_number}) activated their portal account",
            ]);

            return $customer;
        });
    }

    private function lockValidInvitation(string $plainToken): Customer
    {
        $hash = hash('sha256', $plainToken);

        $customer = $this->tenantContext->runAsSystem(
            fn () => Customer::query()->where('invitation_token_hash', $hash)->lockForUpdate()->first()
        );

        if (! $customer || $customer->invitation_expires_at === null || $customer->invitation_expires_at->isPast()) {
            throw new InvalidCustomerInvitationException;
        }

        return $customer;
    }

    private function emailUsedByAnotherActiveAccount(Customer $customer): bool
    {
        return $this->tenantContext->runAsSystem(
            fn () => Customer::query()
                ->where('organization_id', $customer->organization_id)
                ->whereKeyNot($customer->id)
                ->where('email', $customer->email)
                ->whereNotNull('password')
                ->exists()
        );
    }
}
