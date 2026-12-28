<?php

namespace App\Models;

use App\Models\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Refonte des moyens de réception (2026-12-28) : une ligne par moyen configuré, plusieurs lignes
 * du même `type` autorisées (plusieurs comptes Mobile Money) — voir
 * `2026_12_28_102228_create_organization_payment_methods_table.php` pour le raisonnement complet.
 */
class OrganizationPaymentMethod extends Model
{
    use BelongsToOrganization, HasFactory;

    protected $fillable = [
        'type',
        'label',
        'account_name',
        'account_number',
        'link_or_email',
        'is_active',
        'position',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'position' => 'integer',
        ];
    }
}
