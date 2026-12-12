<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Organization extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'name',
        'slug',
        'legal_name',
        'email',
        'phone',
        'address',
        'city',
        'postal_code',
        'country_code',
        'currency',
        'timezone',
        'status',
    ];

    /**
     * Pas de BelongsToOrganization ici : cette table EST le tenant, elle ne lui appartient pas.
     */
    public function members(): HasMany
    {
        return $this->hasMany(OrganizationMember::class);
    }

    public function activeMembers(): HasMany
    {
        return $this->members()->where('status', 'active');
    }

    public function settings(): HasMany
    {
        return $this->hasMany(OrganizationSetting::class);
    }

    public function isActive(): bool
    {
        return $this->status === 'active';
    }
}
