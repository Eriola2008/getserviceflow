<?php

namespace App\Actions\Appointments;

use App\Enums\ContractFrequency;
use App\Models\Contract;
use App\Models\ContractSchedule;
use Carbon\Carbon;
use Carbon\CarbonImmutable;

/**
 * Calcule, de façon pure (aucun effet de bord, aucune écriture), les occurrences d'une règle de
 * récurrence (`06_BUSINESS_LOGIC.md` §6.7) dans une fenêtre bornée. Itération jour par jour plutôt
 * que par « curseur de semaine/mois » : plus simple à vérifier, coût négligeable sur une fenêtre de
 * génération bornée (quelques mois au plus).
 *
 * Le fuseau horaire n'est jamais celui du serveur : toujours celui de l'organisation
 * (`organizations.timezone`), passé explicitement par l'appelant.
 *
 * Correction (audit priorité pré-Phase 10) : `->utc()` sur les deux Carbon retournés est
 * OBLIGATOIRE avant toute sauvegarde Eloquent — vérifié empiriquement par un round-trip réel
 * PostgreSQL. Sans cette conversion, un Carbon construit avec le fuseau de l'organisation
 * conserve son heure « murale » (ex. 9h) mais Eloquent la sérialise via `format()`, qui rend cette
 * heure SANS la convertir ; la session PostgreSQL (forcée en UTC, `config/database.php`)
 * réinterprète alors la chaîne nue comme 9h UTC, jamais 9h dans le fuseau de l'organisation. Cette
 * lacune existait depuis la Phase 7 et n'était couverte par aucun test de bout en bout (seul le
 * Carbon en mémoire, jamais son passage réel par la base, était vérifié) — découverte et corrigée
 * durant cet audit.
 */
class ResolveContractScheduleOccurrences
{
    /**
     * @return array<int, array{start: Carbon, end: Carbon}>
     */
    public function handle(
        ContractSchedule $schedule,
        Contract $contract,
        string $organizationTimezone,
        CarbonImmutable $from,
        CarbonImmutable $until,
        int $serviceDurationMinutes,
    ): array {
        $scheduleStart = CarbonImmutable::parse($schedule->start_date)->startOfDay();

        $effectiveStart = $from->greaterThan($scheduleStart) ? $from : $scheduleStart;
        $effectiveEnd = $until;

        foreach ([$schedule->end_date, $contract->end_date] as $bound) {
            if ($bound !== null) {
                $boundDate = CarbonImmutable::parse($bound)->startOfDay();

                if ($boundDate->lessThan($effectiveEnd)) {
                    $effectiveEnd = $boundDate;
                }
            }
        }

        if ($effectiveStart->greaterThan($effectiveEnd)) {
            return [];
        }

        $rule = $schedule->recurrence_rule;
        $interval = max(1, (int) ($rule['interval'] ?? 1));
        $referenceWeekStart = $scheduleStart->startOfWeek();

        $dates = [];
        $cursor = $effectiveStart;

        while ($cursor->lessThanOrEqualTo($effectiveEnd)) {
            if ($cursor->greaterThanOrEqualTo($scheduleStart) && $this->matchesFrequency($schedule->frequency, $rule, $interval, $scheduleStart, $referenceWeekStart, $cursor)) {
                $dates[] = $cursor;
            }

            $cursor = $cursor->addDay();
        }

        [$hour, $minute] = array_map('intval', explode(':', substr((string) $schedule->start_time, 0, 5)));

        return array_map(function (CarbonImmutable $date) use ($hour, $minute, $organizationTimezone, $serviceDurationMinutes) {
            $start = Carbon::create($date->year, $date->month, $date->day, $hour, $minute, 0, $organizationTimezone);
            $end = $start->copy()->addMinutes($serviceDurationMinutes);

            return ['start' => $start->utc(), 'end' => $end->utc()];
        }, $dates);
    }

    /**
     * @param  array<string, mixed>  $rule
     */
    private function matchesFrequency(
        ContractFrequency $frequency,
        array $rule,
        int $interval,
        CarbonImmutable $scheduleStart,
        CarbonImmutable $referenceWeekStart,
        CarbonImmutable $day,
    ): bool {
        return match ($frequency) {
            ContractFrequency::Once => $day->isSameDay(CarbonImmutable::parse($rule['date'])),
            ContractFrequency::Daily => $scheduleStart->diffInDays($day) % $interval === 0,
            ContractFrequency::Weekly => in_array($day->dayOfWeekIso, $rule['days_of_week'], true)
                && (intdiv($referenceWeekStart->diffInDays($day->startOfWeek()), 7) % $interval === 0),
            ContractFrequency::Monthly => $day->day === min((int) $rule['day_of_month'], $day->daysInMonth)
                && $this->monthsBetween($scheduleStart, $day) % $interval === 0,
        };
    }

    private function monthsBetween(CarbonImmutable $from, CarbonImmutable $to): int
    {
        return ($to->year - $from->year) * 12 + ($to->month - $from->month);
    }
}
