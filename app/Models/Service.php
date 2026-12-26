<?php

namespace App\Models;

use App\Enums\ServiceVisibility;
use App\Models\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Service extends Model
{
    use BelongsToOrganization, HasFactory, SoftDeletes;

    protected $fillable = [
        'name',
        'description',
        'default_price',
        'default_tax_rate',
        'currency',
        'estimated_duration_minutes',
        'is_active',
        'visibility',
        'icon',
    ];

    protected function casts(): array
    {
        return [
            'default_price' => 'decimal:2',
            'default_tax_rate' => 'decimal:2',
            'estimated_duration_minutes' => 'integer',
            'is_active' => 'boolean',
            'visibility' => ServiceVisibility::class,
        ];
    }

    /**
     * Only populated/relevant when `visibility` is `Specific` — a service targeting `All`
     * customers is never expected to have rows here (`SyncServiceCustomers` clears the pivot
     * whenever visibility switches back to `All`, so this relation never silently keeps stale
     * targeting data around once it stops mattering).
     */
    public function customers(): BelongsToMany
    {
        return $this->belongsToMany(Customer::class);
    }

    /**
     * A customer sees this service in their portal/job-request flow — true for every customer
     * when targeting is `All`, true only for customers explicitly attached when it's `Specific`.
     * Checked in-memory against an already-loaded `customers` relation when available (list
     * pages), falls back to a query otherwise (single-record checks).
     */
    public function isVisibleToCustomer(Customer $customer): bool
    {
        if ($this->visibility === ServiceVisibility::All) {
            return true;
        }

        if ($this->relationLoaded('customers')) {
            return $this->customers->contains('id', $customer->id);
        }

        return $this->customers()->whereKey($customer->id)->exists();
    }

    /**
     * Every active service a given customer can see: all `All`-visibility services, plus any
     * `Specific`-visibility service they've been explicitly attached to. The query a customer's
     * portal/job-request flow must always go through — never `Service::active()` alone, which
     * would leak `Specific` services targeted at other customers.
     */
    public function scopeVisibleTo(Builder $query, Customer $customer): Builder
    {
        return $query->where(function (Builder $query) use ($customer) {
            $query->where('visibility', ServiceVisibility::All)
                ->orWhereHas('customers', fn (Builder $query) => $query->whereKey($customer->id));
        });
    }

    /**
     * Relation Eloquent simple (non composite) : correcte uniquement parce que `Service` et
     * `Contract` appliquent tous deux `OrganizationScope` — la requête générée est donc déjà
     * filtrée par l'organisation active des deux côtés. Cette relation ne constitue PAS à elle
     * seule une garantie d'isolation : celle-ci vient de la FK composite PostgreSQL
     * (`contracts_organization_id_service_id_foreign`) et du Global Scope, pas d'Eloquent.
     */
    public function contracts(): HasMany
    {
        return $this->hasMany(Contract::class);
    }

    public function appointments(): HasMany
    {
        return $this->hasMany(Appointment::class);
    }

    public function checklists(): HasMany
    {
        return $this->hasMany(Checklist::class);
    }

    public function isActive(): bool
    {
        return $this->is_active === true;
    }
}
