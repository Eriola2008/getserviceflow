<?php

namespace App\Models;

use App\Enums\ContractStatus;
use App\Models\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;

class Contract extends Model
{
    use BelongsToOrganization, HasFactory, SoftDeletes;

    protected $fillable = [
        'customer_id',
        'service_id',
        'title',
        'unit_price',
        'tax_rate',
        'currency',
        'status',
        'start_date',
        'end_date',
        'notes',
        'signed_at',
    ];

    protected function casts(): array
    {
        return [
            'unit_price' => 'decimal:2',
            'tax_rate' => 'decimal:2',
            'status' => ContractStatus::class,
            'start_date' => 'date',
            'end_date' => 'date',
            'signed_at' => 'datetime',
        ];
    }

    /**
     * Relations Eloquent simples (non composites) : correctes uniquement parce que `Customer`,
     * `Service` et `Contract` appliquent tous `OrganizationScope`. L'isolation réelle contre une
     * référence inter-organisation est garantie par les FK composites PostgreSQL
     * (`contracts_organization_id_customer_id_foreign`, `contracts_organization_id_service_id_foreign`)
     * et par la validation des Form Requests — jamais par ces relations Eloquent seules.
     */
    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function service(): BelongsTo
    {
        return $this->belongsTo(Service::class);
    }

    public function schedules(): HasMany
    {
        return $this->hasMany(ContractSchedule::class);
    }

    /**
     * Interventions générées depuis ce contrat (Phase 7). Un contrat peut aussi n'en avoir aucune
     * (génération pas encore lancée) ou être référencé par des interventions ponctuelles — la
     * relation reste simple, la protection inter-organisation vient de la FK composite
     * `appointments_organization_id_contract_id_foreign`, pas d'elle seule.
     */
    public function appointments(): HasMany
    {
        return $this->hasMany(Appointment::class);
    }

    /**
     * Au plus une ligne : contrainte d'index unique partiel
     * (`contract_schedules_one_active_per_contract`, `03_DATABASE_SCHEMA.md` §15).
     */
    public function activeSchedule(): HasOne
    {
        return $this->hasOne(ContractSchedule::class)->where('is_active', true);
    }

    public function invoices(): HasMany
    {
        return $this->hasMany(Invoice::class);
    }

    public function isTerminal(): bool
    {
        return $this->status->isTerminal();
    }
}
