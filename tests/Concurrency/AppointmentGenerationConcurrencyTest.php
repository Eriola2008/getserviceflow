<?php

use App\Actions\Appointments\GenerateAppointmentsFromContract;
use App\Models\Appointment;
use App\Models\Contract;
use App\Models\Customer;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\Service;
use App\Models\User;
use App\Support\TenantContext;
use Carbon\CarbonImmutable;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;

/**
 * Valide la sérialisation RÉELLE (deux connexions PostgreSQL distinctes) du verrouillage de ligne
 * contrat dans `GenerateAppointmentsFromContract::handle()`. Même raison de ne pas utiliser
 * RefreshDatabase que tests/Concurrency/CustomerNumberConcurrencyTest.php — ignoré sous SQLite,
 * exécuté contre `serviceflow_test` :
 *
 *   DB_CONNECTION=pgsql DB_DATABASE=serviceflow_test APP_ENV=testing php artisan test \
 *     --filter=AppointmentGenerationConcurrencyTest
 */
beforeEach(function () {
    if (DB::connection()->getDriverName() !== 'pgsql') {
        $this->markTestSkipped(
            'Test de concurrence réelle : nécessite PostgreSQL (DB_CONNECTION=pgsql '
            .'DB_DATABASE=serviceflow_test). Ignoré sous SQLite, non représentatif ici.'
        );
    }
});

afterEach(function () {
    app(TenantContext::class)->markUnresolved();

    if (DB::connection()->getDriverName() === 'pgsql' && isset($this->organizationId)) {
        DB::table('activity_logs')->where('organization_id', $this->organizationId)->delete();
        DB::table('appointments')->where('organization_id', $this->organizationId)->delete();
        DB::table('contract_schedules')->where('organization_id', $this->organizationId)->delete();
        DB::table('contracts')->where('organization_id', $this->organizationId)->delete();
        DB::table('services')->where('organization_id', $this->organizationId)->delete();
        DB::table('customers')->where('organization_id', $this->organizationId)->delete();
        $userIds = DB::table('organization_members')->where('organization_id', $this->organizationId)->pluck('user_id');
        DB::table('organization_members')->where('organization_id', $this->organizationId)->delete();
        DB::table('organizations')->where('id', $this->organizationId)->delete();
        DB::table('users')->whereIn('id', $userIds)->delete();
    }
});

it('blocks a concurrent generation attempt on the same contract, then completes without duplicating what the other transaction already committed', function () {
    $organization = Organization::factory()->create();
    $owner = User::factory()->create();

    OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
    ]);

    app(TenantContext::class)->setOrganization($organization->id);

    $customer = Customer::factory()->create(['organization_id' => $organization->id]);
    $service = Service::factory()->create(['organization_id' => $organization->id, 'estimated_duration_minutes' => 60]);

    $contract = Contract::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'status' => 'active',
        'start_date' => '2026-01-01',
    ]);

    $contract->schedules()->create([
        'organization_id' => $organization->id,
        'frequency' => 'weekly',
        'recurrence_rule' => ['interval' => 1, 'days_of_week' => [1]],
        'start_date' => '2026-01-05',
        'start_time' => '09:00:00',
        'is_active' => true,
    ]);

    $this->organizationId = $organization->id;

    config(['database.connections.pgsql_concurrent' => config('database.connections.pgsql')]);
    $second = DB::connection('pgsql_concurrent');

    // "Transaction B" verrouille déjà la ligne contrat (même mécanisme que
    // GenerateAppointmentsFromContract::handle()) et a déjà inséré les 4 occurrences de janvier,
    // sans avoir validé.
    $second->beginTransaction();
    $second->select('select * from contracts where id = ? for update', [$contract->id]);

    foreach (['2026-01-05', '2026-01-12', '2026-01-19', '2026-01-26'] as $date) {
        $second->insert(
            'insert into appointments (organization_id, customer_id, service_id, contract_id, title, unit_price, tax_rate, currency, scheduled_start_at, scheduled_end_at, status, created_at, updated_at) values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, now(), now())',
            [
                $organization->id, $customer->id, $service->id, $contract->id, $contract->title,
                $contract->unit_price, $contract->tax_rate, $contract->currency,
                "{$date} 09:00:00+00", "{$date} 10:00:00+00", 'scheduled',
            ]
        );
    }

    try {
        DB::statement("SET lock_timeout = '500ms'");

        $wasBlocked = false;

        try {
            app(GenerateAppointmentsFromContract::class)->handle(
                $contract,
                CarbonImmutable::parse('2026-01-01'),
                CarbonImmutable::parse('2026-01-31'),
            );
        } catch (QueryException $exception) {
            $wasBlocked = str_contains($exception->getMessage(), '55P03');
        }

        expect($wasBlocked)->toBeTrue('La seconde génération aurait dû être bloquée par le verrou de la première.');

        // "Transaction B" valide : ses 4 interventions de janvier sont désormais visibles.
        $second->commit();

        DB::statement('SET lock_timeout = 0');

        // "Transaction A", désormais débloquée, relance la génération sur la même fenêtre : les
        // 4 occurrences existent déjà (insérées par "B"), aucune nouvelle ne doit être créée.
        $created = app(GenerateAppointmentsFromContract::class)->handle(
            $contract,
            CarbonImmutable::parse('2026-01-01'),
            CarbonImmutable::parse('2026-01-31'),
        );

        expect($created)->toHaveCount(0)
            ->and(Appointment::where('contract_id', $contract->id)->count())->toBe(4);
    } finally {
        if ($second->transactionLevel() > 0) {
            $second->rollBack();
        }
    }
});
