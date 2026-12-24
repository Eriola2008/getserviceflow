<?php

namespace App\Actions\Customers;

use App\Exceptions\Customers\CustomerEmailAlreadyActiveException;
use App\Models\Customer;
use App\Notifications\CustomerInvitationNotification;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;

/**
 * Invitation client par e-mail (2026-12-24) : réutilisée à la fois pour l'envoi automatique à la
 * création d'un client (voir `CreateCustomer`) et pour le bouton "Renvoyer l'invitation" sur la
 * fiche client — strictement la même opération (nouveau jeton, nouvelle expiration, ancien lien
 * immédiatement invalide puisque son empreinte est écrasée).
 */
class SendCustomerInvitation
{
    public function handle(Customer $customer): void
    {
        // Client sans e-mail renseigné : pas d'envoi, jamais d'erreur (cas documenté).
        if ($customer->email === null) {
            return;
        }

        // Compte déjà actif : rien à (ré)inviter. Protège surtout le bouton "Renvoyer", qui ne
        // devrait de toute façon jamais être affiché une fois le statut "Compte actif".
        if ($customer->hasPortalAccess()) {
            return;
        }

        if ($this->emailUsedByAnotherActiveAccount($customer)) {
            throw new CustomerEmailAlreadyActiveException;
        }

        $plainToken = Str::random(40);

        $customer->forceFill([
            'invitation_token_hash' => hash('sha256', $plainToken),
            'invitation_expires_at' => now()->addHours((int) config('customer.invitation_ttl_hours')),
            'invitation_sent_at' => now(),
        ])->save();

        Notification::route('mail', $customer->email)
            ->notify(new CustomerInvitationNotification($customer, $plainToken));
    }

    /**
     * Scopée à la même organisation (le Global Scope tenant de `Customer` s'applique déjà ici,
     * cette méthode tourne toujours dans une requête propriétaire/manager authentifiée) : deux
     * comptes clients ACTIFS (mot de passe défini) partageant un e-mail rendraient la connexion
     * ambiguë (`CustomerUserProvider` retrouve un client par e-mail seul, sans savoir laquelle
     * des deux lignes est la bonne).
     */
    private function emailUsedByAnotherActiveAccount(Customer $customer): bool
    {
        return Customer::query()
            ->whereKeyNot($customer->id)
            ->where('email', $customer->email)
            ->whereNotNull('password')
            ->exists();
    }
}
