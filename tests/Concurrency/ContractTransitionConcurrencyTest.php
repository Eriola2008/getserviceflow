<?php

use App\Actions\Contracts\CancelContract;
use App\Actions\Contracts\EndContract;
use App\Exceptions\Contracts\InvalidContractTransitionException;
use App\Models\Contract;
use App\Models\Customer;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\Service;
use App\Models\User;
use App\Support\TenantContext;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;

/**
 * Valide la sérialisation RÉELLE (deux connexions PostgreSQL distinctes) des transitions de statut
 * de contrat (06_BUSINESS_LOGIC.md §6.6, `TransitionsContractStatus::applyTransition()`). Même
 * raison de ne pas utiliser RefreshDatabase que tests/Concurrency/CustomerNumberConcurrencyTest.php
 * — ignoré sous SQLite, exécuté contre `serviceflow_test` :
 *
 *   DB_CONNECTION=pgsql DB_DATABASE=serviceflow_test APP_ENV=testing php artisan test \
 *     --filter=ContractTransitionConcurrencyTest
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

function makeActiveContractForConcurrency(): array
{
    $organization = Organization::factory()->create();
    $owner = User::factory()->create();

    OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
    ]);

    app(TenantContext::class)->setOrganization($organization->id);

    $customer = Customer::factory()->create(['organization_id' => $organization->id]);
    $service = Service::factory()->create(['organization_id' => $organization->id]);
    $contract = Contract::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'status' => 'active',
    ]);

    return [$organization, $owner, $contract];
}

it('blocks a concurrent transition attempt while another transaction holds the row lock, then applies it against the fresh status', function () {
    [$organization, $owner, $contract] = makeActiveContractForConcurrency();
    $this->organizationId = $organization->id;

    config(['database.connections.pgsql_concurrent' => config('database.connections.pgsql')]);
    $second = DB::connection('pgsql_concurrent');

    // "Transaction B" verrouille déjà la ligne contrat (même mécanisme que
    // TransitionsContractStatus::applyTransition()) et l'a déjà mise en pause, sans valider.
    $second->beginTransaction();
    $second->select('select * from contracts where id = ? for update', [$contract->id]);
    $second->update('update contracts set status = ? where id = ?', ['paused', $contract->id]);

    try {
        DB::statement("SET lock_timeout = '500ms'");

        $wasBlocked = false;

        try {
            // "Transaction A" (ce test) tente de clôturer le même contrat pendant que "Transaction
            // B" détient le verrou sans avoir validé.
            app(EndContract::class)->handle($contract, $owner);
        } catch (QueryException $exception) {
            $wasBlocked = str_contains($exception->getMessage(), '55P03');
        }

        expect($wasBlocked)->toBeTrue('La seconde transaction aurait dû être bloquée par le verrou de la première.');

        // "Transaction B" valide : le contrat est maintenant "paused" en base.
        $second->commit();

        DB::statement('SET lock_timeout = 0');

        // "Transaction A", désormais débloquée, relit le statut SOUS VERROU (pas l'instance
        // potentiellement obsolète passée en paramètre) : paused -> ended est une transition
        // valide, elle doit réussir.
        $ended = app(EndContract::class)->handle($contract, $owner);

        expect($ended->status->value)->toBe('ended')
            ->and($ended->end_date)->not->toBeNull();
    } finally {
        if ($second->transactionLevel() > 0) {
            $second->rollBack();
        }
    }
});

it('rejects a transition based on a stale in-memory status once the fresh row is terminal', function () {
    [$organization, $owner, $contract] = makeActiveContractForConcurrency();
    $this->organizationId = $organization->id;

    // Le contrat est modifié directement en base (simulation d'un autre processus l'ayant déjà
    // terminé) sans jamais rafraîchir l'instance Eloquent en mémoire ci-dessous.
    DB::table('contracts')->where('id', $contract->id)->update(['status' => 'ended']);

    expect($contract->status->value)->toBe('active'); // instance en mémoire toujours "obsolète"

    expect(fn () => app(CancelContract::class)->handle($contract, $owner))
        ->toThrow(InvalidContractTransitionException::class);

    expect($contract->fresh()->status->value)->toBe('ended');
});
