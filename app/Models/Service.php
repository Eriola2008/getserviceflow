<?php

namespace App\Models;

use App\Models\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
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
    ];

    protected function casts(): array
    {
        return [
            'default_price' => 'decimal:2',
            'default_tax_rate' => 'decimal:2',
            'estimated_duration_minutes' => 'integer',
            'is_active' => 'boolean',
        ];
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
