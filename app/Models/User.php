<?php

namespace App\Models;

use App\Enums\OrganizationRole;
use App\Support\TenantContext;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Carbon;
use Laravel\Fortify\Contracts\PasskeyUser;
use Laravel\Fortify\PasskeyAuthenticatable;
use Laravel\Fortify\TwoFactorAuthenticatable;
use Laravel\Sanctum\HasApiTokens;
use NotificationChannels\WebPush\HasPushSubscriptions;

/**
 * @property int $id
 * @property string $name
 * @property string $email
 * @property Carbon|null $email_verified_at
 * @property string $password
 * @property string|null $two_factor_secret
 * @property string|null $two_factor_recovery_codes
 * @property Carbon|null $two_factor_confirmed_at
 * @property string|null $remember_token
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['name', 'email', 'password'])]
#[Hidden(['password', 'two_factor_secret', 'two_factor_recovery_codes', 'remember_token'])]
// Correction explicite (demande du porteur du projet, 2026-12-23) : vérification d'email
// désactivée — MAIL_MAILER=log en production ne livrait jamais le lien de vérification,
// bloquant tout nouvel utilisateur sur /email/verify sans issue. `implements MustVerifyEmail`
// retiré (jamais seulement le middleware `verified`, qui resterait sinon appliqué par Fortify
// via cette interface) — voir aussi config/fortify.php (Features::emailVerification() retiré)
// et routes/web.php|settings.php (middleware `verified` retiré de tous les groupes de routes).
class User extends Authenticatable implements PasskeyUser
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, HasPushSubscriptions, Notifiable, PasskeyAuthenticatable, TwoFactorAuthenticatable;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'two_factor_confirmed_at' => 'datetime',
        ];
    }

    /**
     * Toutes les adhésions de l'utilisateur, quelle que soit l'organisation (architecture prête
     * pour la multi-appartenance — un même User peut avoir plusieurs lignes organization_members).
     */
    public function organizationMemberships(): HasMany
    {
        return $this->hasMany(OrganizationMember::class);
    }

    public function activeOrganizationMemberships(): HasMany
    {
        return $this->organizationMemberships()->where('status', 'active');
    }

    /**
     * Organisation active de la requête courante, telle que résolue par le TenantContext —
     * jamais une sélection arbitraire côté modèle.
     */
    public function activeOrganization(): ?Organization
    {
        $organizationId = app(TenantContext::class)->organizationId();

        if ($organizationId === null) {
            return null;
        }

        return $this->activeOrganizationMemberships()
            ->where('organization_id', $organizationId)
            ->first()
            ?->organization;
    }

    public function roleInActiveOrganization(): ?OrganizationRole
    {
        $organizationId = app(TenantContext::class)->organizationId();

        if ($organizationId === null) {
            return null;
        }

        return $this->activeOrganizationMemberships()
            ->where('organization_id', $organizationId)
            ->first()
            ?->role;
    }
}
