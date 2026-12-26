<?php

namespace App\Actions\Customers;

use App\Enums\CustomerJoinStatus;
use App\Enums\CustomerStatus;
use App\Exceptions\Customers\CustomerJoinRequestEmailTakenException;
use App\Models\Customer;
use App\Models\Organization;
use App\Notifications\ClientJoinRequestSubmittedNotification;
use App\Notifications\NewClientJoinRequestNotification;
use App\Support\TenantContext;
use Illuminate\Support\Facades\DB;

/**
 * Auto-inscription client + choix d'entreprise (demande du porteur du projet, 2026-12-26) : un
 * client crée lui-même son compte ET sa demande d'adhésion en une seule soumission — rien n'est
 * enregistré avant ce moment (même principe que les autres assistants "rien n'est sauvegardé
 * avant l'envoi" de l'app). Même stratégie de verrouillage que `CreateCustomer` (verrou sur la
 * ligne organisation, jamais un agrégat verrouillé directement) pour la numérotation séquentielle
 * ET la détection de doublon, désormais toutes deux à l'intérieur de la transaction.
 */
class SelfRegisterCustomer
{
    public function __construct(private readonly TenantContext $tenantContext) {}

    /**
     * @param  array{name: string, email: string, password: string}  $attributes
     */
    public function handle(Organization $organization, array $attributes): Customer
    {
        $customer = $this->tenantContext->forOrganization(
            $organization->id,
            fn () => DB::transaction(function () use ($organization, $attributes) {
                Organization::query()->whereKey($organization->id)->lockForUpdate()->firstOrFail();

                $alreadyExists = Customer::query()
                    ->where('email', $attributes['email'])
                    ->exists();

                if ($alreadyExists) {
                    throw new CustomerJoinRequestEmailTakenException;
                }

                $nextNumber = Customer::query()->withTrashed()->count() + 1;

                $customer = new Customer([
                    'customer_number' => sprintf('CL-%04d', $nextNumber),
                    'name' => $attributes['name'],
                    'email' => $attributes['email'],
                    'status' => CustomerStatus::Active,
                ]);
                $customer->organization_id = $organization->id;
                $customer->join_status = CustomerJoinStatus::Pending;
                $customer->join_requested_at = now();
                $customer->save();

                $customer->forceFill(['password' => $attributes['password']])->save();

                return $customer;
            }),
        );

        $customer->notify(new ClientJoinRequestSubmittedNotification($organization));
        $organization->notifyOwnersAndManagers(new NewClientJoinRequestNotification($customer));

        return $customer;
    }
}
