<?php

namespace App\Console\Commands;

use App\Actions\Appointments\GenerateAppointmentsFromContract;
use App\Enums\ContractStatus;
use App\Models\Contract;
use App\Models\Organization;
use App\Support\TenantContext;
use Carbon\CarbonImmutable;
use Illuminate\Console\Command;

/**
 * IMPLEMENTATION_ROADMAP.md Phase 7 : génération périodique des interventions depuis les contrats
 * actifs, toutes organisations confondues. Fenêtre de 60 jours glissants, jamais un horizon
 * illimité. Idempotent (voir `GenerateAppointmentsFromContract`) — peut être relancée sans risque
 * de doublon, y compris manuellement en complément du déclenchement planifié.
 */
class GenerateAppointments extends Command
{
    protected $signature = 'appointments:generate {--days=60 : Fenêtre de génération, en jours à partir d\'aujourd\'hui}';

    protected $description = 'Génère les interventions à venir depuis les règles de récurrence des contrats actifs.';

    public function handle(TenantContext $tenantContext, GenerateAppointmentsFromContract $action): int
    {
        $from = CarbonImmutable::now()->startOfDay();
        $until = $from->addDays((int) $this->option('days'));
        $totalCreated = 0;

        $organizationIds = $tenantContext->runAsSystem(fn () => Organization::query()->where('status', 'active')->pluck('id'));

        foreach ($organizationIds as $organizationId) {
            $created = $tenantContext->forOrganization($organizationId, function () use ($action, $from, $until) {
                $count = 0;

                Contract::query()->where('status', ContractStatus::Active)->each(function (Contract $contract) use ($action, $from, $until, &$count) {
                    $count += $action->handle($contract, $from, $until)->count();
                });

                return $count;
            });

            $totalCreated += $created;
        }

        $this->info("{$totalCreated} intervention(s) générée(s) sur {$organizationIds->count()} organisation(s) actives.");

        return self::SUCCESS;
    }
}
