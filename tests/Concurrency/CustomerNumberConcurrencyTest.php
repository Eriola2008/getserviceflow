<?php

use App\Actions\Customers\CreateCustomer;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Support\TenantContext;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;

/**
 * Valide la sérialisation RÉELLE (deux connexions PostgreSQL distinctes) de la génération du
 * `customer_number` séquentiel par organisation (décision Phase 4 point 2). Même raison de ne
 * pas utiliser RefreshDatabase que tests/Concurrency/OrganizationMemberConcurrencyTest.php (voir
 * ce fichier pour l'explication complète) — ignoré sous SQLite, exécuté contre
 * `serviceflow_test` :
 *
 *   DB_CONNECTION=pgsql DB_DATABASE=serviceflow_test APP_ENV=testing php artisan test \
 *     --filter=CustomerNumberConcurrencyTest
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
        DB::table('customers')->where('organization_id', $this->organizationId)->delete();
        $userIds = DB::table('organization_members')->where('organization_id', $this->organizationId)->pluck('user_id');
        DB::table('organization_members')->where('organization_id', $this->organizationId)->delete();
        DB::table('organizations')->where('id', $this->organizationId)->delete();
        DB::table('users')->whereIn('id', $userIds)->delete();
    }
});

it('never assigns the same customer_number to two concurrently created customers in the same organization', function () {
    $organization = Organization::factory()->create();
    $this->organizationId = $organization->id;

    $ownerUser = User::factory()->create();
    OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $ownerUser->id,
    ]);

    app(TenantContext::class)->setOrganization($organization->id);

    // Deuxième connexion PDO indépendante — simule un second processus applicatif créant un
    // client pour la MÊME organisation, en concurrence réelle avec l'appel ci-dessous.
    config(['database.connections.pgsql_concurrent' => config('database.connections.pgsql')]);
    $second = DB::connection('pgsql_concurrent');

    // "Transaction B" verrouille déjà la ligne organisation (même mécanisme que CreateCustomer::
    // handle()) et a déjà inséré son client CL-0001, mais n'a pas encore validé.
    $second->beginTransaction();
    $second->select('select * from organizations where id = ? for update', [$organization->id]);
    $now = now();
    $second->insert(
        'insert into customers (organization_id, customer_number, name, status, created_at, updated_at) values (?, ?, ?, ?, ?, ?)',
        [$organization->id, 'CL-0001', 'Client B', 'active', $now, $now]
    );

    try {
        DB::statement("SET lock_timeout = '500ms'");

        $wasBlocked = false;

        try {
            // "Transaction A" (ce test) tente de créer un client pour la même organisation
            // pendant que "Transaction B" détient le verrou sans avoir validé.
            app(CreateCustomer::class)->handle($ownerUser, ['name' => 'Client A']);
        } catch (QueryException $exception) {
            $wasBlocked = str_contains($exception->getMessage(), '55P03');
        }

        expect($wasBlocked)->toBeTrue('La seconde transaction aurait dû être bloquée par le verrou de la première.');

        // "Transaction B" valide : son client CL-0001 est désormais visible.
        $second->commit();

        DB::statement('SET lock_timeout = 0');

        // "Transaction A", désormais débloquée, recrée son client : doit obtenir CL-0002, jamais
        // CL-0001 (collision), puisque le comptage s'exécute après la libération du verrou.
        $customerA = app(CreateCustomer::class)->handle($ownerUser, ['name' => 'Client A']);

        expect($customerA->customer_number)->toBe('CL-0002');
    } finally {
        if ($second->transactionLevel() > 0) {
            $second->rollBack();
        }
    }
});

it('assigns strictly sequential numbers across a realistic sequence without collision', function () {
    $organization = Organization::factory()->create();
    $this->organizationId = $organization->id;

    $ownerUser = User::factory()->create();
    OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $ownerUser->id,
    ]);

    app(TenantContext::class)->setOrganization($organization->id);

    $first = app(CreateCustomer::class)->handle($ownerUser, ['name' => 'First']);
    $secondCustomer = app(CreateCustomer::class)->handle($ownerUser, ['name' => 'Second']);
    $third = app(CreateCustomer::class)->handle($ownerUser, ['name' => 'Third']);

    expect([$first->customer_number, $secondCustomer->customer_number, $third->customer_number])
        ->toBe(['CL-0001', 'CL-0002', 'CL-0003']);
});
