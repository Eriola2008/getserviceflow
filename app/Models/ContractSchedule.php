<?php

namespace App\Models;

use App\Enums\ContractFrequency;
use App\Models\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ContractSchedule extends Model
{
    use BelongsToOrganization, HasFactory;

    /**
     * Pas de SoftDeletes : volontairement absente de `03_DATABASE_SCHEMA.md` §1 (table sans
     * historique propre — seul le contrat parent porte l'historique, cf. `Contract`).
     */
    protected $fillable = [
        'contract_id',
        'frequency',
        'recurrence_rule',
        'start_date',
        'end_date',
        'start_time',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'frequency' => ContractFrequency::class,
            'recurrence_rule' => 'array',
            'start_date' => 'date',
            'end_date' => 'date',
            'is_active' => 'boolean',
        ];
    }

    public function contract(): BelongsTo
    {
        return $this->belongsTo(Contract::class);
    }
}
