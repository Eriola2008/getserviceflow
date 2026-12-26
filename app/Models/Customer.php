<?php

namespace App\Models;

use App\Enums\CustomerJoinStatus;
use App\Enums\CustomerPortalStatus;
use App\Enums\CustomerStatus;
use App\Models\Concerns\BelongsToOrganization;
use Illuminate\Auth\Authenticatable;
use Illuminate\Contracts\Auth\Authenticatable as AuthenticatableContract;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Notifications\Notifiable;
use NotificationChannels\WebPush\HasPushSubscriptions;

/**
 * Portail client (demande du porteur du projet, 2026-12-23) : `Authenticatable` (trait générique
 * de Laravel, pas la classe de base `User`, qui supposerait la table `users`) rend ce modèle
 * utilisable par la garde `customer` (voir `config/auth.php`) — totalement distincte de la garde
 * `web` (propriétaire/équipe) : un client authentifié ne satisfait jamais le middleware `auth`
 * par défaut, et réciproquement. `password` reste `null` tant que l'accès n'a pas été
 * explicitement donné — voir `hasPortalAccess()`.
 *
 * Invitation client par e-mail (2026-12-24) : `password` n'est JAMAIS mass-assignable (absent de
 * `$fillable`) — le propriétaire ne saisit plus jamais le mot de passe d'un client à sa place.
 * Il n'est écrit que via `forceFill()` dans `ActivateCustomerPortalAccess`, au moment où le
 * client lui-même clique sur son lien d'invitation et choisit son propre mot de passe. Pareil
 * pour `invitation_token_hash` : jamais exposé (voir `#[Hidden]` ci-dessous), jamais mass-assigné.
 */
#[Hidden(['password', 'remember_token', 'invitation_token_hash'])]
class Customer extends Model implements AuthenticatableContract
{
    use Authenticatable, BelongsToOrganization, HasFactory, HasPushSubscriptions, Notifiable, SoftDeletes;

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
    ];

    protected function casts(): array
    {
        return [
            'status' => CustomerStatus::class,
            'photo_consent_at' => 'datetime',
            'password' => 'hashed',
            'invitation_expires_at' => 'datetime',
            'invitation_sent_at' => 'datetime',
            'join_status' => CustomerJoinStatus::class,
            'join_requested_at' => 'datetime',
            'join_responded_at' => 'datetime',
        ];
    }

    public function hasPortalAccess(): bool
    {
        return $this->password !== null;
    }

    /**
     * Auto-inscription client (2026-12-26) : `join_status` reste `NULL` pour tout client créé
     * par l'owner (flux inchangé, jamais bloqué) — seul un client qui s'est inscrit lui-même sur
     * `/client` démarre à `pending`. Tant que ce n'est pas `accepted`, `EnsureCustomerJoinAccepted`
     * bloque l'accès aux fonctionnalités réelles du portail.
     */
    public function hasAcceptedJoinRequest(): bool
    {
        return $this->join_status === null || $this->join_status === CustomerJoinStatus::Accepted;
    }

    public function joinRespondedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'join_responded_by');
    }

    /**
     * Les 3 seuls états affichés sur la fiche client (voir `CustomerController::edit()` et le
     * composant React correspondant) : jamais de distinction "expirée" côté badge — un lien
     * expiré reste simplement "Invitation envoyée", avec le bouton "Renvoyer" pour la
     * remplacer. La nuance n'est vérifiée qu'au moment où le client clique dessus
     * (`ActivateCustomerPortalAccess`).
     */
    public function portalStatus(): CustomerPortalStatus
    {
        if ($this->hasPortalAccess()) {
            return CustomerPortalStatus::Active;
        }

        if ($this->invitation_token_hash !== null) {
            return CustomerPortalStatus::Invited;
        }

        return CustomerPortalStatus::NotInvited;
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

    public function appointmentRequests(): HasMany
    {
        return $this->hasMany(AppointmentRequest::class);
    }

    public function contracts(): HasMany
    {
        return $this->hasMany(Contract::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    /**
     * Services explicitly targeted at this customer (`Service::$visibility === Specific`) — never
     * the full catalog. Use `visibleServices()` on `Organization`/a scoped query when you need
     * "every service this customer can actually see", which also includes every `All`-visibility
     * service.
     */
    public function services(): BelongsToMany
    {
        return $this->belongsToMany(Service::class);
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
