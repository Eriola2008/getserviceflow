<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Notifications\Notification as NotificationClass;
use Illuminate\Support\Facades\Notification;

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

    public function subscription(): HasOne
    {
        return $this->hasOne(Subscription::class);
    }

    /**
     * Notifie par e-mail tous les owners actifs de l'organisation (mission de finalisation,
     * Partie 4 : rappel d'essai, paiement échoué, annulation) — source UNIQUE de cette résolution
     * propriétaire(s)/e-mail, pour que chaque notification d'abonnement ne la réimplémente pas.
     */
    public function notifyOwners(NotificationClass $notification): void
    {
        $emails = $this->members()
            ->where('role', 'owner')
            ->where('status', 'active')
            ->with('user:id,email')
            ->get()
            ->pluck('user.email')
            ->filter();

        foreach ($emails as $email) {
            Notification::route('mail', $email)->notify($notification);
        }
    }

    public function isActive(): bool
    {
        return $this->status === 'active';
    }
}
