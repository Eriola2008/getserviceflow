<?php

namespace App\Enums;

/**
 * 03_DATABASE_SCHEMA.md §6 : statut unique de référence, explicitement déclaré comme remplaçant
 * les 2 cycles de vie concurrents trouvés dans la documentation source (06_BUSINESS_LOGIC.md §7.1
 * utilise une liste différente à 7 valeurs incluant `pending`/`rescheduled` — non reprise ici,
 * conformément à la préséance établie par `PROJECT_MASTER_CONTEXT.md` §4).
 *
 * `scheduled → confirmed → in_progress → completed`, embranchements vers `cancelled`/`no_show`
 * possibles uniquement depuis `scheduled`/`confirmed` (pas depuis `in_progress`, la mention
 * contraire de 06_BUSINESS_LOGIC.md §7.9 n'est pas reprise — le schéma fait foi). `completed` est
 * terminal : « aucune transition retour n'est autorisée sans passer par un processus de correction
 * tracé » (hors périmètre Phase 7).
 *
 * **Correction (rapport de bug réel d'Abiola, autorisation explicite) :** `confirmed` était
 * jusqu'ici une étape obligatoire entre `scheduled` et `in_progress` — une employée cliquant
 * directement sur « Démarrer » depuis `scheduled` recevait systématiquement une erreur de
 * transition invalide (`Transition from "Scheduled" to "In progress" is not allowed.`),
 * reproduit et confirmé. `scheduled → in_progress` est désormais autorisé directement :
 * `confirmed` reste un statut valide (donnée existante jamais invalidée, toujours accessible si
 * un owner/manager veut confirmer avant le jour J) mais n'est plus un passage obligé pour
 * démarrer une mission — le parcours employé réel à trois états (Prévue/En cours/Terminée) prime
 * sur la machine à quatre états d'origine.
 *
 * **Validation finale (Lot 1, 2026-12-25, autorisation explicite) :** un employé qui termine une
 * mission (`CompleteAppointment`) ne la rend plus directement `completed` — elle passe par
 * `awaiting_validation`. Seul un owner/manager peut la faire passer à `completed` (action
 * `ValidateAppointment`, qui déclenche alors — et alors seulement — la notification client) ou la
 * renvoyer en correction vers `in_progress` (`RequestAppointmentCorrection`, motif obligatoire).
 * `completed` reste terminal.
 */
enum AppointmentStatus: string
{
    case Scheduled = 'scheduled';
    case Confirmed = 'confirmed';
    case InProgress = 'in_progress';
    case AwaitingValidation = 'awaiting_validation';
    case Completed = 'completed';
    case Cancelled = 'cancelled';
    case NoShow = 'no_show';

    public function label(): string
    {
        return match ($this) {
            self::Scheduled => 'Scheduled',
            self::Confirmed => 'Confirmed',
            self::InProgress => 'In progress',
            self::AwaitingValidation => 'Awaiting validation',
            self::Completed => 'Completed',
            self::Cancelled => 'Cancelled',
            self::NoShow => 'No-show',
        };
    }

    /**
     * @return array<int, self>
     */
    public function allowedTransitions(): array
    {
        return match ($this) {
            self::Scheduled => [self::Confirmed, self::InProgress, self::Cancelled, self::NoShow],
            self::Confirmed => [self::InProgress, self::Cancelled, self::NoShow],
            self::InProgress => [self::AwaitingValidation],
            self::AwaitingValidation => [self::Completed, self::InProgress],
            self::Completed, self::Cancelled, self::NoShow => [],
        };
    }

    public function canTransitionTo(self $target): bool
    {
        return in_array($target, $this->allowedTransitions(), true);
    }

    public function isTerminal(): bool
    {
        return $this->allowedTransitions() === [];
    }
}
