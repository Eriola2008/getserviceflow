<?php

namespace App\Models;

use App\Enums\SubscriptionPlan;
use App\Enums\SubscriptionStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Pas de `BelongsToOrganization` ici, par le même raisonnement que `Organization` elle-même :
 * cette ligne décrit la relation d'abonnement de l'organisation AVEC ServiceFlow (le SaaS), elle
 * n'appartient pas à son propre tenant. Point décisif supplémentaire : le webhook Paddle
 * (`PaddleWebhookController`) n'a par construction aucun contexte tenant résolu (appel
 * serveur-à-serveur, hors middleware `tenant`) — un global scope basé sur `TenantContext`
 * renverrait toujours zéro ligne, quel que soit l'`organization_id` passé explicitement.
 */
class Subscription extends Model
{
    use HasFactory;

    protected $fillable = [
        'organization_id',
        'paddle_subscription_id',
        'paddle_customer_id',
        'status',
        'plan',
        'price_id',
        'current_period_end',
        'trial_ends_at',
        'trial_reminder_sent_at',
    ];

    protected function casts(): array
    {
        return [
            'status' => SubscriptionStatus::class,
            'plan' => SubscriptionPlan::class,
            'current_period_end' => 'datetime',
            'trial_ends_at' => 'datetime',
            'trial_reminder_sent_at' => 'datetime',
        ];
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    public function isActive(): bool
    {
        return $this->status === SubscriptionStatus::Active;
    }

    public function isTrialing(): bool
    {
        return $this->status === SubscriptionStatus::Trialing
            && $this->trial_ends_at !== null
            && $this->trial_ends_at->isFuture();
    }

    public function isTrialExpired(): bool
    {
        return $this->status === SubscriptionStatus::Trialing
            && $this->trial_ends_at !== null
            && $this->trial_ends_at->isPast();
    }

    /**
     * Essai en cours (mission, Partie 2.3) : toujours Growth, quelle que soit la formule
     * finalement choisie par l'organisation pour l'après-essai (`plan`) — jamais Pro. Une fois
     * l'essai terminé, seule une formule active (statut Paddle `active`) donne un accès réel.
     */
    public function effectivePlan(): ?SubscriptionPlan
    {
        if ($this->isTrialing()) {
            return SubscriptionPlan::trialPlan();
        }

        if ($this->status === SubscriptionStatus::Active) {
            return $this->plan;
        }

        return null;
    }

    /**
     * Accès complet au produit : essai en cours OU abonnement Paddle réellement actif. Tout le
     * reste (essai expiré, `past_due`, `paused`, `canceled`, `none`) retire l'accès aux opérations
     * de création — jamais la consultation/export, voir `EnsureSubscriptionAllowsWrites`.
     */
    public function hasWriteAccess(): bool
    {
        return $this->isTrialing() || $this->status === SubscriptionStatus::Active;
    }

    public function employeeLimit(): ?int
    {
        return $this->effectivePlan()?->employeeLimit();
    }

    public function appointmentsPerMonthLimit(): ?int
    {
        return $this->effectivePlan()?->appointmentsPerMonthLimit();
    }
}
