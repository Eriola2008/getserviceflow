<?php

namespace App\Actions\Customers;

use App\Exceptions\Customers\DuplicateCustomerDetectedException;
use App\Models\ActivityLog;
use App\Models\Customer;
use App\Models\User;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class UpdateCustomer
{
    /**
     * @param  array{name: string, email?: string|null, phone?: string|null, address?: string|null, notes?: string|null, password?: string}  $attributes
     */
    public function handle(Customer $customer, array $attributes, User $actor, bool $confirmDuplicate = false): Customer
    {
        return DB::transaction(function () use ($customer, $attributes, $actor, $confirmDuplicate) {
            if (! $confirmDuplicate) {
                $matches = $this->findPotentialDuplicates($customer, $attributes['email'] ?? null, $attributes['phone'] ?? null);

                if ($matches->isNotEmpty()) {
                    throw new DuplicateCustomerDetectedException($matches);
                }
            }

            $customer->update($attributes);

            ActivityLog::create([
                'organization_id' => $customer->organization_id,
                'user_id' => $actor->id,
                'action' => 'customer.updated',
                'subject_type' => Customer::class,
                'subject_id' => $customer->id,
                'description' => "Client \"{$customer->name}\" ({$customer->customer_number}) updated by {$actor->name}",
            ]);

            return $customer;
        });
    }

    /**
     * @return Collection<int, Customer>
     */
    private function findPotentialDuplicates(Customer $customer, ?string $email, ?string $phone): Collection
    {
        if (! $email && ! $phone) {
            return collect();
        }

        return Customer::query()
            ->whereKeyNot($customer->id)
            ->where(function ($query) use ($email, $phone) {
                if ($email) {
                    $query->orWhere('email', $email);
                }

                if ($phone) {
                    $query->orWhere('phone', $phone);
                }
            })
            ->get();
    }
}
