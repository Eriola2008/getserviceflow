<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Notifications\Notification as NotificationClass;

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
        'payment_mobile_money_number',
        'payment_beneficiary_name',
        'payment_instructions',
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
    /**
     * Notifie le/les User réels (jamais `Notification::route('mail', $email)` sur une simple
     * chaîne) : un notifiable anonyme ne peut pas recevoir le canal `database` (aucune ligne
     * `notifiable_id`/`notifiable_type` à laquelle l'attacher) — nécessaire depuis que certaines
     * notifications (ex. `SubscriptionActivatedNotification`) s'affichent aussi dans le site, pas
     * seulement par email.
     */
    public function notifyOwners(NotificationClass $notification): void
    {
        $this->members()
            ->where('role', 'owner')
            ->where('status', 'active')
            ->with('user')
            ->get()
            ->pluck('user')
            ->filter()
            ->each(fn (User $user) => $user->notify($notification));
    }

    public function isActive(): bool
    {
        return $this->status === 'active';
    }
}
