<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

/**
 * Modèle d'authentification entièrement séparé des comptes organisationnels (`User`) et des
 * `OrganizationMember` — aucune relation vers `organizations`. Un Platform Admin n'est jamais
 * automatiquement membre d'une organisation (Décision 4).
 */
#[Hidden(['password', 'remember_token'])]
class PlatformAdmin extends Authenticatable
{
    use HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'password',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'password' => 'hashed',
        ];
    }

    public function isActive(): bool
    {
        return $this->status === 'active';
    }
}
