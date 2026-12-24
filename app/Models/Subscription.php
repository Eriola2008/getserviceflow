<?php

namespace App\Models;

use App\Enums\SubscriptionPlan;
use App\Enums\SubscriptionStatus;
use Carbon\CarbonInterface;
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
        'last_renewal_transaction_id',
        'current_period_start',
        'current_period_end',
        'trial_ends_at',
        'trial_reminder_sent_at',
        'expiry_reminder_3d_sent_at',
        'expiry_reminder_1d_sent_at',
        'expiry_reminder_0d_sent_at',
    ];

    protected function casts(): array
    {
        return [
            'status' => SubscriptionStatus::class,
            'plan' => SubscriptionPlan::class,
            'current_period_start' => 'datetime',
            'current_period_end' => 'datetime',
            'trial_ends_at' => 'datetime',
            'trial_reminder_sent_at' => 'datetime',
            'expiry_reminder_3d_sent_at' => 'datetime',
            'expiry_reminder_1d_sent_at' => 'datetime',
            'expiry_reminder_0d_sent_at' => 'datetime',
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
     * Filet de sécurité en profondeur (jamais le mécanisme principal, qui reste le webhook Paddle
     * `subscription.*`/`transaction.completed` faisant passer `status` à `past_due`/`canceled`) :
     * si un renouvellement automatique Paddle échoue silencieusement, ou si un webhook est
     * retardé/perdu, `status` pourrait rester `Active` indéfiniment alors que la période payée
     * est bel et bien terminée — sans cette vérification de date, l'accès resterait ouvert pour
     * toujours après un seul paiement. `current_period_end === null` reste permissif (jamais de
     * blocage rétroactif non prévu explicitement, même principe que `EnsureSubscriptionAllowsWrites`).
     */
    public function isPeriodExpired(): bool
    {
        return $this->current_period_end !== null && $this->current_period_end->isPast();
    }

    /**
     * Essai en cours (correction audit permissions, Partie 2.1) : porte sur la formule RÉELLEMENT
     * choisie par l'owner à l'inscription (`plan`, voir `StartOrganizationSubscription`), jamais
     * systématiquement Growth — le repli sur `SubscriptionPlan::trialPlan()` ne couvre plus que les
     * données antérieures à cette correction, où `plan` pouvait rester `null` pendant l'essai. Une
     * fois l'essai terminé, seule une formule active (statut Paddle `active`) donne un accès réel.
     */
    public function effectivePlan(): ?SubscriptionPlan
    {
        if ($this->isTrialing()) {
            return $this->plan ?? SubscriptionPlan::trialPlan();
        }

        if ($this->status === SubscriptionStatus::Active && ! $this->isPeriodExpired()) {
            return $this->plan;
        }

        return null;
    }

    /**
     * Accès complet au produit : essai en cours OU abonnement Paddle réellement actif ET dont la
     * période payée n'est pas terminée (`isPeriodExpired()`, filet de sécurité). Tout le reste
     * (essai expiré, période payée expirée, `past_due`, `paused`, `canceled`, `none`) retire
     * l'accès aux opérations de création — jamais la consultation/export, voir
     * `EnsureSubscriptionAllowsWrites`.
     */
    public function hasWriteAccess(): bool
    {
        return $this->isTrialing()
            || ($this->status === SubscriptionStatus::Active && ! $this->isPeriodExpired());
    }

    /**
     * `null` si aucune échéance connue. Sinon, un entier SIGNÉ sans ambiguïté — jamais
     * `diffInDays(..., false)` (convention de signe de Carbon non fiable d'une version à l'autre,
     * vérifiée empiriquement comme source d'erreurs courante) : positif = jours restants, négatif
     * = jours de retard, zéro = expire aujourd'hui. Affiché tel quel sur /billing
     * (`BillingController`), jamais recalculé côté React.
     */
    public function daysRemainingInPeriod(): ?int
    {
        if ($this->current_period_end === null) {
            return null;
        }

        $secondsRemaining = $this->current_period_end->copy()->startOfDay()->timestamp
            - now()->startOfDay()->timestamp;

        return intdiv($secondsRemaining, 86400);
    }

    /**
     * Variantes "toujours affichables" de `current_period_start`/`current_period_end`/
     * `daysRemainingInPeriod()` pour /billing (demande explicite du porteur du projet,
     * 2026-12-24 : "Afficher TOUJOURS plan/statut/date début/date expiration/jours restants") —
     * `current_period_*` restent `null` tant qu'aucun paiement réel n'a eu lieu (pendant l'essai),
     * ce qui masquait ce bloc entier sur la page. Ces 3 méthodes ne remplacent JAMAIS les
     * originales ailleurs (rappels d'expiration notamment, voir `SubscriptionExpirationReminder`,
     * qui ne doivent jamais se déclencher sur une date d'essai) — uniquement pour l'affichage.
     */
    public function displayPeriodStart(): ?CarbonInterface
    {
        return $this->current_period_start ?? ($this->isTrialing() ? $this->created_at : null);
    }

    public function displayPeriodEnd(): ?CarbonInterface
    {
        return $this->current_period_end ?? ($this->isTrialing() ? $this->trial_ends_at : null);
    }

    public function displayDaysRemaining(): ?int
    {
        if ($this->current_period_end !== null) {
            return $this->daysRemainingInPeriod();
        }

        if (! $this->isTrialing()) {
            return null;
        }

        $secondsRemaining = $this->trial_ends_at->copy()->startOfDay()->timestamp
            - now()->startOfDay()->timestamp;

        return intdiv($secondsRemaining, 86400);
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
