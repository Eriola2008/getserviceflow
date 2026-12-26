<?php

namespace App\Actions\Appointments;

use App\Enums\AppointmentStatus;
use App\Models\ActivityLog;
use App\Models\Appointment;
use App\Models\Contract;
use App\Models\Organization;
use App\Models\Service;
use App\Models\User;
use App\Support\SubscriptionLimits;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

/**
 * 06_BUSINESS_LOGIC.md §7.2 : instantané du service et du prix enregistré à la création, jamais
 * recalculé ensuite (décision Phase 7). Si `contract_id` est fourni, le prix/TVA/devise viennent du
 * contrat (déjà indépendants du catalogue depuis la Phase 6) ; sinon directement du service.
 *
 * Correction (audit priorité pré-Phase 10) : `scheduled_start_at` arrive du formulaire comme une
 * valeur « horloge murale » sans fuseau (`<input type="datetime-local">`, ex. `2026-01-15T09:00`).
 * Avant cette correction, `Carbon::parse()` l'interprétait dans le fuseau par défaut de
 * l'application (`config('app.timezone')`, UTC) — jamais celui de l'organisation.
 *
 * `->utc()` après `Carbon::parse($value, $organizationTimezone)` est OBLIGATOIRE, pas cosmétique :
 * vérifié empiriquement (round-trip réel PostgreSQL) qu'Eloquent sérialise un `Carbon` via
 * `format()`, qui rend l'heure dans le fuseau COURANT de l'instance sans jamais la convertir —
 * sans `->utc()`, un Carbon « 9h Lagos » produit la chaîne nue `"09:00:00"`, que la session
 * PostgreSQL (forcée en UTC, `config/database.php`) réinterprète comme 9h UTC (10h Lagos), pas 9h
 * Lagos. Cette même lacune existait dans `ResolveContractScheduleOccurrences` (Phase 7, jamais
 * vérifiée par un test de bout en bout jusqu'à cet audit) — corrigée au même endroit.
 */
class CreateAppointment
{
    public function __construct(
        private readonly AssignMemberToAppointment $assignMember,
        private readonly SubscriptionLimits $limits,
    ) {}

    /**
     * @param  array{customer_id: int, service_id?: int|null, contract_id?: int|null, title: string, description?: string|null, address?: string|null, scheduled_start_at: string, organization_member_ids?: array<int, int>, unit_price?: float|string, tax_rate?: float|string, currency?: string, duration_minutes?: int, payment_collection_method?: string|null}  $attributes
     */
    public function handle(User $user, array $attributes): Appointment
    {
        return DB::transaction(function () use ($user, $attributes) {
            $organization = $user->activeOrganization();

            abort_if($organization === null, 403);

            // Verrou unique sur la ligne organisation (même convention que CreateCustomer) :
            // sérialise la vérification de la limite de missions/mois (mission, Partie 2.4) face à
            // des créations concurrentes.
            Organization::query()->whereKey($organization->id)->lockForUpdate()->firstOrFail();
            $this->limits->assertCanCreateAppointment($organization);

            $memberIds = $attributes['organization_member_ids'] ?? [];
            unset($attributes['organization_member_ids']);

            $durationMinutes = $attributes['duration_minutes'] ?? null;
            unset($attributes['duration_minutes']);

            $service = ! empty($attributes['service_id']) ? Service::findOrFail($attributes['service_id']) : null;

            // Lot 2 (rework) : `service_id` peut être une simple étiquette de catalogue posée sur
            // une demande client dont le prix réel a été négocié (`unit_price` déjà fourni
            // explicitement par l'appelant, voir `ClientAppointmentRequestController::
            // acceptOffer()`) — dans ce cas le prix du catalogue ne doit JAMAIS écraser le prix
            // accepté par les deux parties. Un contrat reste prioritaire sur tout le reste.
            if (! empty($attributes['contract_id'])) {
                $contract = Contract::findOrFail($attributes['contract_id']);
                $attributes['unit_price'] = $contract->unit_price;
                $attributes['tax_rate'] = $contract->tax_rate;
                $attributes['currency'] = $contract->currency;
            } elseif ($service !== null && ! array_key_exists('unit_price', $attributes)) {
                // Le prix du catalogue est désormais optionnel (retour terrain, 2026-12-26) —
                // repli sur 0 pour ne jamais violer la contrainte NOT NULL de `appointments`,
                // owner/manager ajuste ensuite manuellement si besoin.
                $attributes['unit_price'] = $service->default_price ?? 0;
                $attributes['tax_rate'] = $service->default_tax_rate ?? 0;
                $attributes['currency'] = $service->currency;
            }

            $start = Carbon::parse($attributes['scheduled_start_at'], $organization->timezone)->utc();
            $attributes['scheduled_start_at'] = $start;
            $attributes['scheduled_end_at'] = $start->copy()->addMinutes(
                $durationMinutes ?? $service?->estimated_duration_minutes ?? 60,
            );
            $attributes['status'] = AppointmentStatus::Scheduled;
            $attributes['created_by'] = $user->id;

            $appointment = Appointment::create($attributes);

            $appointment->statusHistory()->create([
                'organization_id' => $appointment->organization_id,
                'old_status' => null,
                'new_status' => AppointmentStatus::Scheduled->value,
                'changed_by' => $user->id,
                'comment' => null,
            ]);

            foreach ($memberIds as $memberId) {
                $this->assignMember->handle($appointment, (int) $memberId, $user);
            }

            ActivityLog::create([
                'organization_id' => $organization->id,
                'user_id' => $user->id,
                'action' => 'appointment.created',
                'subject_type' => Appointment::class,
                'subject_id' => $appointment->id,
                'description' => "Job \"{$appointment->title}\" created by {$user->name}",
            ]);

            return $appointment->fresh(['assignments']);
        });
    }
}
