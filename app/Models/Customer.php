<?php

namespace App\Models;

use App\Enums\CustomerStatus;
use App\Models\Concerns\BelongsToOrganization;
use Illuminate\Auth\Authenticatable;
use Illuminate\Contracts\Auth\Authenticatable as AuthenticatableContract;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * Portail client (demande du porteur du projet, 2026-12-23) : `Authenticatable` (trait générique
 * de Laravel, pas la classe de base `User`, qui supposerait la table `users`) rend ce modèle
 * utilisable par la garde `customer` (voir `config/auth.php`) — totalement distincte de la garde
 * `web` (propriétaire/équipe) : un client authentifié ne satisfait jamais le middleware `auth`
 * par défaut, et réciproquement. `password` reste `null` tant que l'accès n'a pas été
 * explicitement donné — voir `hasPortalAccess()`.
 */
#[Hidden(['password', 'remember_token'])]
class Customer extends Model implements AuthenticatableContract
{
    use Authenticatable, BelongsToOrganization, HasFactory, SoftDeletes;

    protected $fillable = [
        'customer_number',
        'name',
        'email',
        'phone',
        'address',
        'notes',
        'photo_consent_at',
        'status',
        'created_by',
        'password',
    ];

    protected function casts(): array
    {
        return [
            'status' => CustomerStatus::class,
            'photo_consent_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function hasPortalAccess(): bool
    {
        return $this->password !== null;
    }

    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function invoices(): HasMany
    {
        return $this->hasMany(Invoice::class);
    }

    public function appointments(): HasMany
    {
        return $this->hasMany(Appointment::class);
    }

    public function contracts(): HasMany
    {
        return $this->hasMany(Contract::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    public function isActive(): bool
    {
        return $this->status === CustomerStatus::Active;
    }

    public function isArchived(): bool
    {
        return $this->status === CustomerStatus::Archived;
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('status', CustomerStatus::Active);
    }

    public function scopeArchived(Builder $query): Builder
    {
        return $query->where('status', CustomerStatus::Archived);
    }
}
