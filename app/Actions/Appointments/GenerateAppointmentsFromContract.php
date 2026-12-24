<?php

namespace App\Actions\Appointments;

use App\Enums\AppointmentStatus;
use App\Enums\ContractStatus;
use App\Models\ActivityLog;
use App\Models\Appointment;
use App\Models\Contract;
use App\Support\SubscriptionLimits;
use Carbon\CarbonImmutable;
use Illuminate\Database\QueryException;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

/**
 * Génère les interventions d'un contrat depuis sa règle de récurrence active
 * (`IMPLEMENTATION_ROADMAP.md` Phase 7). Idempotente : relancer sur la même fenêtre ne crée jamais
 * de doublon (vérification d'existence + contrainte unique en dernier recours) ; ne modifie et ne
 * supprime jamais une intervention déjà générée, y compris si le contrat ou sa récurrence changent
 * ensuite (06_BUSINESS_LOGIC.md §6.8, instruction Phase 7).
 */
class GenerateAppointmentsFromContract
{
    public function __construct(
        private readonly ResolveContractScheduleOccurrences $resolver,
        private readonly SubscriptionLimits $limits,
    ) {}

    /**
     * @return Collection<int, Appointment>
     */
    public function handle(Contract $contract, CarbonImmutable $from, CarbonImmutable $until): Collection
    {
        // Verrouillage de la ligne contrat : sérialise deux générations concurrentes pour le MÊME
        // contrat (même stratégie que les transitions de statut, Phase 6) — la contrainte unique
        // sur `appointments` reste une seconde ligne de défense si jamais la génération s'exécute
        // un jour hors de cette Action.
        return DB::transaction(function () use ($contract, $from, $until) {
            $locked = Contract::query()->whereKey($contract->id)->lockForUpdate()->firstOrFail();

            // Un contrat qui n'est plus actif (pause, fin, annulation) ne doit produire aucune
            // NOUVELLE intervention — les interventions déjà générées ne sont jamais affectées
            // (06_BUSINESS_LOGIC.md §6.6).
            if ($locked->status !== ContractStatus::Active) {
                return collect();
            }

            $schedule = $locked->activeSchedule()->first();

            if ($schedule === null) {
                return collect();
            }

            $organization = $locked->organization;
            $service = $locked->service;

            $occurrences = $this->resolver->handle(
                $schedule,
                $locked,
                $organization->timezone,
                $from,
                $until,
                $service->estimated_duration_minutes,
            );

            $created = collect();
            $limitReached = false;

            foreach ($occurrences as $occurrence) {
                $alreadyExists = Appointment::query()
                    ->where('contract_id', $locked->id)
                    ->where('scheduled_start_at', $occurrence['start'])
                    ->exists();

                if ($alreadyExists) {
                    continue;
                }

                // Mission de finalisation, Partie G : la limite de missions/mois ne doit pas
                // pouvoir être contournée par la génération automatique depuis un contrat
                // récurrent — pas d'exception ici (aucune réponse HTTP à renvoyer depuis une
                // commande planifiée) : on arrête simplement d'en générer de nouvelles pour cette
                // organisation ce mois-ci, sans toucher à celles déjà créées dans cette même
                // exécution ni aux interventions existantes.
                if ($this->limits->hasReachedAppointmentLimit($organization)) {
                    $limitReached = true;

                    break;
                }

                try {
                    $appointment = DB::transaction(fn () => Appointment::create([
                        'customer_id' => $locked->customer_id,
                        'contract_id' => $locked->id,
                        'service_id' => $locked->service_id,
                        'title' => $locked->title,
                        'unit_price' => $locked->unit_price,
                        'tax_rate' => $locked->tax_rate,
                        'currency' => $locked->currency,
                        'scheduled_start_at' => $occurrence['start'],
                        'scheduled_end_at' => $occurrence['end'],
                        'status' => AppointmentStatus::Scheduled,
                    ]));
                } catch (QueryException $exception) {
                    if ($this->isUniqueViolation($exception)) {
                        // Générée entre-temps par un appel concurrent (défense en profondeur,
                        // le verrou de ligne ci-dessus rend ce cas improbable mais pas impossible
                        // si la génération s'exécute un jour sans passer par cette Action).
                        continue;
                    }

                    throw $exception;
                }

                $created->push($appointment);
            }

            if ($created->isNotEmpty()) {
                ActivityLog::create([
                    'organization_id' => $locked->organization_id,
                    'user_id' => null,
                    'action' => 'appointment.generated',
                    'subject_type' => Contract::class,
                    'subject_id' => $locked->id,
                    'description' => "{$created->count()} mission(s) générée(s) pour le contrat « {$locked->title} »",
                ]);
            }

            if ($limitReached) {
                ActivityLog::create([
                    'organization_id' => $locked->organization_id,
                    'user_id' => null,
                    'action' => 'appointment.generation_capped',
                    'subject_type' => Contract::class,
                    'subject_id' => $locked->id,
                    'description' => "La génération automatique de missions pour « {$locked->title} » a été plafonnée par la limite mensuelle de l'offre — changez d'offre pour générer le reste.",
                ]);
            }

            return $created;
        });
    }

    private function isUniqueViolation(QueryException $exception): bool
    {
        return str_contains($exception->getMessage(), 'appointments_contract_occurrence_unique');
    }
}
