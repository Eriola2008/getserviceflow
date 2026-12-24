<?php

namespace App\Actions\Customers;

use App\Enums\CustomerStatus;
use App\Models\ActivityLog;
use App\Models\Customer;
use App\Models\User;

class RestoreCustomer
{
    public function handle(Customer $customer, User $actor): Customer
    {
        $customer->update(['status' => CustomerStatus::Active]);

        ActivityLog::create([
            'organization_id' => $customer->organization_id,
            'user_id' => $actor->id,
            'action' => 'customer.restored',
            'subject_type' => Customer::class,
            'subject_id' => $customer->id,
            'description' => "Client « {$customer->name} » ({$customer->customer_number}) restauré par {$actor->name}",
        ]);

        return $customer;
    }
}
