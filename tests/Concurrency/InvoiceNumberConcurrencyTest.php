<?php

use App\Actions\Invoices\IssueInvoice;
use App\Models\Customer;
use App\Models\Invoice;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Support\TenantContext;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;

/**
 * Valide la sérialisation RÉELLE (deux connexions PostgreSQL distinctes) de l'attribution du
 * numéro définitif à l'émission (`IssueInvoice`, `document_sequences`, décision Phase 9). Même
 * raison de ne pas utiliser RefreshDatabase que tests/Concurrency/CustomerNumberConcurrencyTest.php
 * — ignoré sous SQLite, exécuté contre `serviceflow_test` :
 *
 *   DB_CONNECTION=pgsql DB_DATABASE=serviceflow_test APP_ENV=testing php artisan test \
 *     --filter=InvoiceNumberConcurrencyTest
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
        DB::table('document_sequences')->where('organization_id', $this->organizationId)->delete();
        DB::table('invoices')->where('organization_id', $this->organizationId)->delete();
        DB::table('customers')->where('organization_id', $this->organizationId)->delete();
        $userIds = DB::table('organization_members')->where('organization_id', $this->organizationId)->pluck('user_id');
        DB::table('organization_members')->where('organization_id', $this->organizationId)->delete();
        DB::table('organizations')->where('id', $this->organizationId)->delete();
        DB::table('users')->whereIn('id', $userIds)->delete();
    }
});

it('never assigns the same invoice_number to two concurrently issued invoices in the same organization', function () {
    $organization = Organization::factory()->create();
    $this->organizationId = $organization->id;

    $owner = User::factory()->create();
    OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
    ]);

    app(TenantContext::class)->setOrganization($organization->id);

    $customer = Customer::factory()->create(['organization_id' => $organization->id]);
    $invoiceA = Invoice::factory()->create(['organization_id' => $organization->id, 'customer_id' => $customer->id]);

    $year = (int) now()->year;

    config(['database.connections.pgsql_concurrent' => config('database.connections.pgsql')]);
    $second = DB::connection('pgsql_concurrent');

    // "Transaction B" verrouille déjà la ligne organisation (même mécanisme qu'IssueInvoice::
    // handle()) et a déjà attribué FACT-<année>-0001, mais n'a pas encore validé.
    $second->beginTransaction();
    $second->select('select * from organizations where id = ? for update', [$organization->id]);
    $now = now();
    $second->insert(
        'insert into document_sequences (organization_id, document_type, year, current_number, created_at, updated_at) values (?, ?, ?, ?, ?, ?)',
        [$organization->id, 'invoice', $year, 1, $now, $now]
    );

    try {
        DB::statement("SET lock_timeout = '500ms'");

        $wasBlocked = false;

        try {
            // "Transaction A" (ce test) tente d'émettre une facture pour la même organisation
            // pendant que "Transaction B" détient le verrou sans avoir validé.
            app(IssueInvoice::class)->handle($invoiceA, $owner);
        } catch (QueryException $exception) {
            $wasBlocked = str_contains($exception->getMessage(), '55P03');
        }

        expect($wasBlocked)->toBeTrue('La seconde transaction aurait dû être bloquée par le verrou de la première.');

        // "Transaction B" valide : sa séquence (current_number = 1) est désormais visible.
        $second->commit();

        DB::statement('SET lock_timeout = 0');

        // "Transaction A", désormais débloquée, émet sa facture : doit obtenir le numéro 0002,
        // jamais 0001 (collision), puisque l'incrémentation s'exécute après la libération du verrou.
        $issuedA = app(IssueInvoice::class)->handle($invoiceA, $owner);

        expect($issuedA->invoice_number)->toBe(sprintf('FACT-%d-0002', $year));
    } finally {
        if ($second->transactionLevel() > 0) {
            $second->rollBack();
        }
    }
});

it('assigns strictly sequential invoice numbers across a realistic sequence without collision', function () {
    $organization = Organization::factory()->create();
    $this->organizationId = $organization->id;

    $owner = User::factory()->create();
    OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
    ]);

    app(TenantContext::class)->setOrganization($organization->id);

    $customer = Customer::factory()->create(['organization_id' => $organization->id]);
    $year = (int) now()->year;

    $invoices = Invoice::factory()->count(3)->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
    ]);

    $numbers = $invoices->map(fn (Invoice $invoice) => app(IssueInvoice::class)->handle($invoice, $owner)->invoice_number);

    expect($numbers->all())->toBe([
        sprintf('FACT-%d-0001', $year),
        sprintf('FACT-%d-0002', $year),
        sprintf('FACT-%d-0003', $year),
    ]);
});
