<?php

namespace App\Models;

use App\Enums\PaymentCollectionMethod;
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
        'payment_mobile_money_network',
        'payment_beneficiary_name',
        'payment_bank_name',
        'payment_bank_account_name',
        'payment_bank_account_number',
        'payment_card_link',
        'payment_cash_accepted',
        'payment_collection_method',
        'payment_instructions',
    ];

    protected function casts(): array
    {
        return [
            'payment_cash_accepted' => 'boolean',
            'payment_collection_method' => PaymentCollectionMethod::class,
        ];
    }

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

    public function paymentMethods(): HasMany
    {
        return $this->hasMany(OrganizationPaymentMethod::class)->orderBy('position');
    }

    /**
     * Source unique de vérité pour "cette organisation peut-elle être payée aujourd'hui ?" —
     * utilisée par la garde `offerPrice()` (payer avant), le bandeau propriétaire, et le
     * présentateur client (`PaymentDetailsPresenter`). Jamais recalculée différemment ailleurs.
     */
    public function hasActivePaymentMethod(): bool
    {
        return (bool) $this->payment_cash_accepted || $this->paymentMethods()->where('is_active', true)->exists();
    }

    /**
     * Auto-inscription client + choix d'entreprise (2026-12-26) : utilisée par l'annuaire public
     * (`ClientSelfRegistrationController`), donc sans le Global Scope tenant de `Service`
     * (`BelongsToOrganization`) — cette relation traverse volontairement plusieurs organisations
     * à la fois, l'appelant doit toujours filtrer lui-même sur `is_active`/`visibility`.
     */
    public function services(): HasMany
    {
        return $this->hasMany(Service::class)->withoutGlobalScopes();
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

    /**
     * Correctif de précision (Lot 6, 2026-12-25) : les notifications OPÉRATIONNELLES (nouvelle
     * demande client, message reçu, reprogrammation/annulation demandée, preuve de paiement
     * soumise, ajustement de prix proposé...) doivent atteindre owner ET manager — le manager a un
     * rôle FULL identique à owner sur ces modules (`04_SECURITY_AND_PERMISSIONS.md` §3.1), jamais
     * seulement READ. `notifyOwners()` ci-dessus reste volontairement réservée aux notifications
     * propres à l'abonnement ServiceFlow lui-même (essai, paiement d'abonnement, résiliation) —
     * un manager n'a et ne doit avoir aucun accès à la facturation de l'organisation (nav
     * "Billing", owner uniquement), donc jamais destinataire de celles-ci.
     */
    public function notifyOwnersAndManagers(NotificationClass $notification): void
    {
        $this->members()
            ->whereIn('role', ['owner', 'manager'])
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
