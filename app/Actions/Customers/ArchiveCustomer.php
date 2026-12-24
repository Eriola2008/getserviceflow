<?php

namespace App\Actions\Customers;

use App\Enums\CustomerStatus;
use App\Models\ActivityLog;
use App\Models\Customer;
use App\Models\User;

/**
 * Décision Phase 4 point 5 : aucune suppression définitive exposée en V1 — seule l'archivage
 * (réversible) est proposé. `deleted_at` reste présent au schéma pour un usage futur, non utilisé
 * par ce flux (06_BUSINESS_LOGIC.md §5.3).
 */
class ArchiveCustomer
{
    public function handle(Customer $customer, User $actor): Customer
    {
        $customer->update(['status' => CustomerStatus::Archived]);

        ActivityLog::create([
            'organization_id' => $customer->organization_id,
            'user_id' => $actor->id,
            'action' => 'customer.archived',
            'subject_type' => Customer::class,
            'subject_id' => $customer->id,
            'description' => "Client \"{$customer->name}\" ({$customer->customer_number}) archived by {$actor->name}",
        ]);

        return $customer;
    }
}
